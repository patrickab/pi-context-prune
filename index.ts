/**
 * context-prune — Pi extension entry point
 *
 * Wires together all modules:
 *   config       — load/save ~/.pi/agent/context-prune/settings.json
 *   batch-capture — serialize turn_end event into CapturedBatch
 *   summarizer   — call LLM to summarize a CapturedBatch
 *   indexer      — maintain Map<toolCallId, ToolCallRecord> + session persistence
 *   pruner       — filter context event messages
 *   query-tool   — register context_tree_query tool
 *   commands     — register /pruner command + message renderer
 *
 * Usage:  pi -e .
 */

import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { SETTINGS_PATH, formatSummarizerModel, hasGlobalSettingsFile, loadConfig } from "./src/config.js";
import { captureBatch, captureUnindexedBatchesFromSession, groupBatchesByMode } from "./src/batch-capture.js";
import { summarizeBatches } from "./src/summarizer.js";
import { ToolCallIndexer } from "./src/indexer.js";
import { annotateWithRefs, pruneMessages } from "./src/pruner.js";
import { annotateWithUnprunedCount } from "./src/reminder.js";
import { CONTEXT_FOLD_TOOL_NAME, FOLD_SYSTEM_PROMPT, annotateFoldNote, applyFolds, foldsWaiting, registerFoldTool, stripFoldArguments, tagTurns, turnNumbers } from "./src/folds.js";
import { registerQueryTool } from "./src/query-tool.js";
import { registerCommands, setPruneStatusWidget, pruneStatusText, pendingTurnsText } from "./src/commands.js";
import { formatSummaryToolCallRefs, makeSummaryDetails, wrapSummaryForContext } from "./src/summary-refs.js";
import type { ContextPruneConfig, CapturedBatch, IndexEntryData, PruneFrontier, FlushOptions } from "./src/types.js";
import {
  DEFAULT_CONFIG,
  CONTEXT_PRUNE_TOOL_NAME,
  CONTEXT_TAG_TOOL_NAMES,
  AGENTIC_AUTO_SYSTEM_PROMPT,
  CUSTOM_TYPE_SUMMARY,
  CUSTOM_TYPE_INDEX,
  CUSTOM_TYPE_STATS,
  CUSTOM_TYPE_FRONTIER,
} from "./src/types.js";
import { StatsAccumulator } from "./src/stats.js";
import { registerContextPruneTool } from "./src/context-prune-tool.js";
import { PruneFrontierTracker } from "./src/frontier.js";
import { reportSummarizerUsage, type UsageSession } from "./src/usage-report.js";

export default function (pi: ExtensionAPI) {
  // Shared mutable config reference — updated by /pruner commands
  const currentConfig: { value: ContextPruneConfig } = {
    value: { ...DEFAULT_CONFIG, pruneOn: "every-turn" },
  };

  // Shared indexer — rebuilt from session on every session_start / session_tree
  const indexer = new ToolCallIndexer();

  // Shared stats accumulator — tracks cumulative token/cost stats for summarizer calls
  const statsAccum = new StatsAccumulator();

  // Shared prune frontier — tracks the last completed prune attempt boundary
  const frontier = new PruneFrontierTracker();

  // Whether index/stats/frontier have been rebuilt from the current session branch.
  // session_start normally does this, but another extension's session_start handler
  // may trigger an agent turn before ours has run (load order), so the context hook
  // hydrates on demand as a fallback — otherwise that turn would go out unpruned.
  let hydrated = false;
  const hydrateFromSession = (ctx: ExtensionContext) => {
    indexer.reconstructFromSession(ctx);
    statsAccum.reconstructFromSession(ctx);
    frontier.reconstructFromSession(ctx);
    hydrated = true;
  };

  // Pending batches — accumulated until the prune trigger fires
  const pendingBatches: CapturedBatch[] = [];

  // The session's config loads asynchronously in session_start. Until it has, currentConfig holds the defaults
  // (pruning off), so a turn another extension starts from its own session_start would go out with the whole
  // unpruned, unfolded history. Every handler that shapes a request awaits this load first.
  let configLoad: Promise<void> | undefined;
  const ensureConfig = (ctx: ExtensionContext): Promise<void> =>
    (configLoad ??= (async () => {
      // Load effective config (defaults -> global -> trusted project), migrating legacy v2 keys in place.
      const trustedProject = typeof ctx.isProjectTrusted === "function" ? ctx.isProjectTrusted() : false;
      currentConfig.value = await loadConfig({ cwd: ctx.cwd, trustedProject, persistMigration: true });
      // Toggle context_prune tool activation for agentic-auto mode
      syncToolActivation();
    })());
  let isFlushing = false;
  let usageWarningSessionId: string | undefined;
  const notifyUsageError = (ctx: ExtensionContext, sessionId: string, error: unknown) => {
    if (usageWarningSessionId === sessionId) return;
    usageWarningSessionId = sessionId;
    safeNotify(ctx, `pruner: could not record summarizer usage: ${errorMessage(error)}`, "warning");
  };

  type FlushResult =
    | { ok: true; reason: "flushed" | "skipped-oversized"; batchCount: number; toolCallCount: number; rawCharCount: number; summaryCharCount: number; range?: string; keptRange?: string }
    | { ok: false; reason: "empty" | "already-flushing" | "summarizer-failed" | "stale-context" | "failed" | "aborted"; error?: string };

  type SessionAppender = {
    appendCustomEntry(customType: string, data?: unknown): string;
    appendCustomMessageEntry(customType: string, content: string, display: boolean, details?: unknown): string;
  };

  const isStaleContextError = (err: unknown) =>
    err instanceof Error && err.message.includes("This extension ctx is stale");

  const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

  const safeNotify = (ctx: any, message: string, type: "info" | "warning" | "error" = "info") => {
    try {
      ctx.ui.notify(message, type);
    } catch (err) {
      if (!isStaleContextError(err)) throw err;
    }
  };

  const assistantMessageHasToolCalls = (message: any) =>
    message?.role === "assistant" &&
    Array.isArray(message.content) &&
    message.content.some((block: any) => block?.type === "toolCall");

  const isFinalAssistantMessage = (message: any) => message?.role === "assistant" && !assistantMessageHasToolCalls(message);

  const trimBatchToPendingRange = (batch: CapturedBatch): CapturedBatch | null => {
    const currentFrontier = frontier.get();
    let toolCalls = batch.toolCalls;

    // The indexer tells us what was successfully summarized earlier.
    toolCalls = toolCalls.filter((tc) => !indexer.isSummarized(tc.toolCallId));
    if (toolCalls.length === 0) return null;

    // The frontier tells us the last attempted boundary even when the attempt did
    // not persist index entries (e.g. skipped-oversized). When the LLM prunes in
    // the middle of a long tool chain, keep later tool calls from the same turn
    // instead of dropping the whole batch on the floor.
    if (!currentFrontier) return { ...batch, toolCalls };
    if (batch.turnIndex < currentFrontier.lastAttemptedTurnIndex) return null;
    if (batch.turnIndex > currentFrontier.lastAttemptedTurnIndex) return { ...batch, toolCalls };

    const originalIndex = toolCalls.findIndex((tc) => tc.toolCallId === currentFrontier.lastAttemptedToolCallId);
    if (originalIndex < 0) return { ...batch, toolCalls };

    const remaining = toolCalls.slice(originalIndex + 1);
    if (remaining.length === 0) return null;
    return { ...batch, toolCalls: remaining };
  };

  const restoreBatches = (batches: CapturedBatch[]) => {
    pendingBatches.unshift(...batches);
  };

  const persistBatchIndex = (batch: CapturedBatch, appendEntry: (customType: string, data?: unknown) => void) => {
    const records = batch.toolCalls.map((tc) => ({
      toolCallId: tc.toolCallId,
      toolName: tc.toolName,
      args: tc.args,
      resultText: tc.resultText,
      isError: tc.isError,
      turnIndex: batch.turnIndex,
      timestamp: batch.timestamp,
    }));

    for (const record of records) {
      indexer.getIndex().set(record.toolCallId, record);
    }

    appendEntry(CUSTOM_TYPE_INDEX, { toolCalls: records } as IndexEntryData);
  };

  // ── Helper: capture + trim + group pending batches (no LLM work) ──────────
  // Exposed to commands.ts via registerCommands so /pruner now can preview the
  // queue before opening the multi-row progress overlay.
  const capturePendingBatches = (ctx: any): CapturedBatch[] => {
    let batches: CapturedBatch[] = [];
    try {
      const branch = ctx.sessionManager.getBranch();
      batches = captureUnindexedBatchesFromSession(branch, indexer, [CONTEXT_PRUNE_TOOL_NAME]);
    } catch {
      batches = pendingBatches.slice();
    }
    batches = batches
      .map((batch) => trimBatchToPendingRange(batch))
      .filter((batch): batch is CapturedBatch => batch !== null);
    return groupBatchesByMode(batches, currentConfig.value.batchingMode);
  };

  // "t1–t3, t5": consecutive refs collapse into ranges.
  const formatRefRange = (shortIds: string[]): string => {
    const parts: string[] = [];
    let start = 0;
    const num = (ref: string) => Number(/^t(\d+)$/.exec(ref)?.[1] ?? NaN);
    for (let i = 1; i <= shortIds.length; i++) {
      if (i < shortIds.length && num(shortIds[i]) === num(shortIds[i - 1]) + 1) continue;
      parts.push(i - 1 === start ? shortIds[start] : `${shortIds[start]}–${shortIds[i - 1]}`);
      start = i;
    }
    return parts.join(", ");
  };

  // A summary the session model wrote itself (context_prune's `summary`): it has the whole conversation, so no
  // summarizer model runs. One message carries it for every pending batch, headed by the range of refs it covers;
  // the refs cited inside it were shown to the model on each pending result (annotateWithRefs).
  const persistOwnSummary = (
    ctx: any,
    batches: CapturedBatch[],
    summary: string,
    delivery: "runtime" | "session",
    appendEntry: (customType: string, data?: unknown) => void,
    appendSummaryMessage: (content: string, details: unknown) => void,
    keep: string[] = [],
  ): FlushResult => {
    if (!summary) return { ok: false, reason: "failed", error: "summary is empty" };

    // `keep` names pending results by the refs shown on them; those stay raw and pending.
    const pendingCalls = batches.flatMap((batch) => batch.toolCalls.map((tc) => ({ tc, batch })));
    const preview = indexer.previewRefs(pendingCalls.map(({ tc }) => tc.toolCallId));
    const idByRef = new Map([...preview].map(([id, ref]) => [ref, id]));
    const unknown = keep.filter((ref) => !idByRef.has(ref));
    if (unknown.length > 0) {
      restoreBatches(batches);
      return { ok: false, reason: "failed", error: `keep names refs that are not pending: ${unknown.join(", ")}. Pending: ${[...idByRef.keys()].join(", ")}` };
    }
    const keptIds = new Set(keep.map((ref) => idByRef.get(ref)!));
    if (keptIds.size === pendingCalls.length) return restoreBatches(batches), { ok: false, reason: "empty", error: "every pending result is in keep" };
    const keptRefs = [...keptIds].map((toolCallId) => ({ shortId: preview.get(toolCallId)!, toolCallId }));
    indexer.registerKeptRefs(keptRefs);
    const keptBatches = batches
      .map((batch) => ({ ...batch, toolCalls: batch.toolCalls.filter((tc) => keptIds.has(tc.toolCallId)) }))
      .filter((batch) => batch.toolCalls.length > 0);
    restoreBatches(keptBatches);
    batches = batches
      .map((batch) => ({ ...batch, toolCalls: batch.toolCalls.filter((tc) => !keptIds.has(tc.toolCallId)) }))
      .filter((batch) => batch.toolCalls.length > 0);

    const refs = batches.flatMap((batch) => indexer.allocateSummaryRefs(batch));
    const range = formatRefRange(refs.map((ref) => ref.shortId));
    const summaryText = wrapSummaryForContext(`[pruned ${range}]\n${summary}`);
    const lastBatch = batches[batches.length - 1];
    const toolCalls = batches.flatMap((batch) => batch.toolCalls);
    const details = {
      toolCallRefs: refs,
      toolNames: toolCalls.map((tc) => tc.toolName),
      turnIndex: lastBatch.turnIndex,
      timestamp: lastBatch.timestamp,
      ownSummary: true,
      keptRefs,
    };
    if (delivery === "runtime") {
      pi.sendMessage({ customType: CUSTOM_TYPE_SUMMARY, content: summaryText, display: false, details }, { deliverAs: "steer" });
      indexer.registerSummaryRefs(refs);
      for (const batch of batches) indexer.addBatch(batch, pi);
    } else {
      appendSummaryMessage(summaryText, details);
      indexer.registerSummaryRefs(refs);
      for (const batch of batches) persistBatchIndex(batch, appendEntry);
    }

    const rawCharCount = toolCalls.reduce((sum, tc) => sum + tc.resultText.length + JSON.stringify(tc.args ?? {}).length, 0);
    const result: FlushResult = { ok: true, reason: "flushed", batchCount: batches.length, toolCallCount: toolCalls.length, rawCharCount, summaryCharCount: summaryText.length, range, keptRange: keptRefs.length > 0 ? formatRefRange(keptRefs.map((ref) => ref.shortId)) : undefined };

    // The frontier makes later captures skip everything up to it. With kept results it may only reach the last
    // pruned call before the first kept one, or a kept result could never be pruned later.
    const firstKept = pendingCalls.findIndex(({ tc }) => keptIds.has(tc.toolCallId));
    const frontierCall = firstKept < 0 ? pendingCalls[pendingCalls.length - 1] : pendingCalls[firstKept - 1];
    if (!frontierCall) {
      setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());
      return result;
    }
    const { tc: lastTC, batch: frontierBatch } = frontierCall;
    const frontierSnapshot: PruneFrontier = {
      lastAttemptedToolCallId: lastTC.toolCallId,
      lastAttemptedToolName: lastTC.toolName,
      lastAttemptedTurnIndex: frontierBatch.turnIndex,
      lastAttemptedTimestamp: frontierBatch.timestamp,
      attemptedBatchCount: batches.length,
      attemptedToolCallCount: toolCalls.length,
      rawCharCount,
      summaryCharCount: summaryText.length,
      outcome: "summarized",
    };
    frontier.advance(frontierSnapshot);
    if (delivery === "runtime") frontier.persist(pi);
    else appendEntry(CUSTOM_TYPE_FRONTIER, frontierSnapshot);
    setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());
    return result;
  };

  // Summarizes + indexes all pending batches.
  // Execution strategy (parallel vs serial) is controlled by config.batchExecution
  // (default: "parallel"). Runtime delivery is used while the agent/tool loop is
  // active so Pi can place steer messages at protocol-safe boundaries. Session
  // delivery is used only for agent-message's final-message flush, where
  // print-mode Pi may invalidate pi.* while the summarizer LLM call is in flight.
  const flushPending = async (ctx: any, options: FlushOptions = {}): Promise<FlushResult> => {
    if (isFlushing) return { ok: false, reason: "already-flushing" };

    // Use pre-captured batches if provided (avoids double-capture when the
    // caller previewed the queue before opening the progress overlay).
    let batches: CapturedBatch[] = options.previewedBatches ?? capturePendingBatches(ctx);

    if (batches.length === 0) return { ok: false, reason: "empty" };

    // Bail out before we drain pendingBatches so they don't need restoring.
    if (options.signal?.aborted) return { ok: false, reason: "aborted" };

    // Draining the queue since we've captured the state via session or slice.
    // We drain BEFORE the await so concurrent calls (though guarded by isFlushing)
    // or rapid turn-ends don't result in double-summarization.
    pendingBatches.length = 0;

    isFlushing = true;

    const delivery = options.delivery ?? "runtime";
    let usageSession: UsageSession;
    let usageSessionId: string;
    let sessionManager: SessionAppender | undefined;
    try {
      // Both runtime and print-mode calls must use the original session manager.
      usageSession = ctx.sessionManager as UsageSession;
      usageSessionId = usageSession.getSessionId();
      if (delivery === "session") sessionManager = usageSession as unknown as SessionAppender;
    } catch (err) {
      restoreBatches(batches);
      isFlushing = false;
      return { ok: false, reason: isStaleContextError(err) ? "stale-context" : "failed", error: errorMessage(err) };
    }
    let reportedCount = 0;
    const onUsage = (batch: CapturedBatch, response: import("@earendil-works/pi-ai").AssistantMessage) => {
      statsAccum.add(response.usage);
      reportedCount++;
      reportSummarizerUsage(usageSession, response, batch, (error) => notifyUsageError(ctx, usageSessionId, error));
    };
    const persistStats = () => {
      try {
        if (delivery === "session") sessionManager!.appendCustomEntry(CUSTOM_TYPE_STATS, statsAccum.getStats());
        else statsAccum.persist(pi);
      } catch (err) {
        notifyUsageError(ctx, usageSessionId, err);
      }
    };

    const appendEntry = (customType: string, data?: unknown) => sessionManager!.appendCustomEntry(customType, data);
    const appendSummaryMessage = (content: string, details: unknown) =>
      sessionManager!.appendCustomMessageEntry(CUSTOM_TYPE_SUMMARY, content, false, details);

    try {
      setPruneStatusWidget(ctx, currentConfig.value, "summarizing…", statsAccum.getStats());

      const reportBatchTextProgress = (index: number, total: number, batch: CapturedBatch, receivedChars: number) => {
        options.onBatchTextProgress?.(index, total, batch, receivedChars);
      };

      if (options.summary !== undefined) return persistOwnSummary(ctx, batches, options.summary.trim(), delivery, appendEntry, appendSummaryMessage, options.keep);

      // Summarize batches according to config.batchExecution (parallel by default,
      // or serial when opted in via settings).
      const results = await summarizeBatches(batches, currentConfig.value, ctx, {
        onProgress: options.onProgress,
        onBatchTextProgress: reportBatchTextProgress,
        onUsage,
        signal: options.signal,
        sessionId: usageSessionId,
      });

      // Process results in order; stop at first null (individual call failure).
      // Batches before the first failure are persisted; remaining are restored to
      // pendingBatches so they are retried on the next flush.
      const processedBatches: CapturedBatch[] = [];
      let totalRawCharCount = 0;
      let totalSummaryCharCount = 0;
      let totalToolCallCount = 0;
      const oversizedBatches: CapturedBatch[] = [];
      const outgoing: { batch: CapturedBatch; refs: ReturnType<typeof indexer.allocateSummaryRefs>; text: string }[] = [];
      let firstFailureIndex = -1;

      for (let i = 0; i < batches.length; i++) {
        const result = results[i];
        if (!result) {
          firstFailureIndex = i;
          break;
        }

        const batch = batches[i];
        const batchRawCharCount = batch.toolCalls.reduce((s, tc) => s + tc.resultText.length, 0);
        const summaryRefs = indexer.allocateSummaryRefs(batch);
        const summaryText = wrapSummaryForContext(result.summaryText + formatSummaryToolCallRefs(summaryRefs));
        const shouldSkipOversized = summaryText.length > batchRawCharCount;

        totalRawCharCount += batchRawCharCount;
        totalSummaryCharCount += summaryText.length;
        totalToolCallCount += batch.toolCalls.length;

        const batchDetails = makeSummaryDetails(batch, summaryRefs);

        try {
          if (!shouldSkipOversized) {
            // Write one hidden summary message per turn and index its tool calls.
            // `display: false` keeps the summary in future LLM context and session
            // history without printing the full markdown block into Pi's main window.
            if (delivery === "runtime") {
              // Sent after the loop, as one message for the whole prune (see below).
              outgoing.push({ batch, refs: summaryRefs, text: result.summaryText });
            } else {
              appendSummaryMessage(summaryText, batchDetails);
              indexer.registerSummaryRefs(summaryRefs);
              persistBatchIndex(batch, appendEntry);
            }
          } else {
            oversizedBatches.push(batch);
          }
        } catch (err) {
          // Persistence error mid-loop: stop here, restore this and remaining batches.
          if (isStaleContextError(err)) {
            restoreBatches(batches.slice(i));
            // Advance frontier to what we managed to persist before this point
            break;
          }
          throw err;
        }

        processedBatches.push(batch);
      }

      // One message per prune. Pi delivers one steering message per assistant turn: a message
      // per batch left the later ones queued, and each then started a model call of its own
      // after the agent had already answered.
      if (outgoing.length > 0) {
        const refs = outgoing.flatMap((sent) => sent.refs);
        const last = outgoing[outgoing.length - 1].batch;
        const content = wrapSummaryForContext(outgoing.map((sent) => sent.text.trim()).join("\n\n") + formatSummaryToolCallRefs(refs));
        const details = {
          toolCallRefs: refs,
          toolNames: outgoing.flatMap((sent) => sent.batch.toolCalls.map((tc) => tc.toolName)),
          turnIndex: last.turnIndex,
          timestamp: last.timestamp,
        };
        try {
          pi.sendMessage({ customType: CUSTOM_TYPE_SUMMARY, content, display: false, details }, { deliverAs: "steer" });
          for (const sent of outgoing) {
            indexer.registerSummaryRefs(sent.refs);
            indexer.addBatch(sent.batch, pi);
          }
        } catch (err) {
          if (!isStaleContextError(err)) throw err;
          restoreBatches(processedBatches);
          processedBatches.length = 0;
        }
      }

      // Restore unprocessed batches (those at and after the first failure)
      if (firstFailureIndex >= 0) {
        restoreBatches(batches.slice(firstFailureIndex));
      }

      if (processedBatches.length === 0) {
        // Nothing was persisted (all calls failed or first call failed)
        setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());
        return { ok: false, reason: "summarizer-failed" };
      }

      // Advance frontier to the last batch we actually processed.
      const lastBatch = processedBatches[processedBatches.length - 1];
      const lastTC = lastBatch.toolCalls[lastBatch.toolCalls.length - 1];
      const allOversized = oversizedBatches.length === processedBatches.length;
      const frontierSnapshot: PruneFrontier = {
        lastAttemptedToolCallId: lastTC.toolCallId,
        lastAttemptedToolName: lastTC.toolName,
        lastAttemptedTurnIndex: lastBatch.turnIndex,
        lastAttemptedTimestamp: lastBatch.timestamp,
        attemptedBatchCount: processedBatches.length,
        attemptedToolCallCount: totalToolCallCount,
        rawCharCount: totalRawCharCount,
        summaryCharCount: totalSummaryCharCount,
        outcome: allOversized ? "skipped-oversized" : "summarized",
      };

      try {
        if (delivery === "runtime") {
          frontier.advance(frontierSnapshot);
          frontier.persist(pi);
        } else {
          frontier.advance(frontierSnapshot);
          appendEntry(CUSTOM_TYPE_FRONTIER, frontierSnapshot);
        }
      } catch (err) {
        return { ok: false, reason: isStaleContextError(err) ? "stale-context" : "failed", error: errorMessage(err) };
      }

      setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());

      // Respect notifySkipped for both automatic flushes and /pruner now.
      if (currentConfig.value.notifySkipped) {
        for (const batch of oversizedBatches) {
          const batchRaw = batch.toolCalls.reduce((s, tc) => s + tc.resultText.length, 0);
          const batchSummaryLen = results[batches.indexOf(batch)]?.summaryText.length ?? 0;
          safeNotify(
            ctx,
            `pruner: skipped pruning turn ${batch.turnIndex} (${batch.toolCalls.length} tool call${batch.toolCalls.length === 1 ? "" : "s"}) — summary was ${batchSummaryLen} chars vs ${batchRaw} raw chars; frontier advanced past this range`,
            "warning"
          );
        }
      }

      return {
        ok: true,
        reason: allOversized ? "skipped-oversized" : "flushed",
        batchCount: processedBatches.length,
        toolCallCount: totalToolCallCount,
        rawCharCount: totalRawCharCount,
        summaryCharCount: totalSummaryCharCount,
      };
    } catch (err) {
      restoreBatches(batches);
      // When the abort signal fired, summarizeBatch rethrows rather than
      // swallowing the error.  Don't show a UI error — the user intended this.
      if (options.signal?.aborted) {
        setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());
        return { ok: false, reason: "aborted" };
      }
      if (isStaleContextError(err)) {
        return { ok: false, reason: "stale-context", error: errorMessage(err) };
      }
      safeNotify(ctx, `pruner: summarization failed: ${errorMessage(err)}`, "error");
      return { ok: false, reason: "failed", error: errorMessage(err) };
    } finally {
      if (reportedCount > 0) persistStats();
      isFlushing = false;
    }
  };

  // ── Helper: toggle context_prune tool activation based on config ───────────
  // Uses `pi` (ExtensionRuntime) because getActiveTools/setActiveTools are
  // runtime methods, NOT part of ExtensionContext/ExtensionCommandContext.
  const syncToolActivation = () => {
    const shouldActivate = currentConfig.value.enabled && currentConfig.value.pruneOn === "agentic-auto";
    const activeTools = pi.getActiveTools();
    const own = [CONTEXT_PRUNE_TOOL_NAME, CONTEXT_FOLD_TOOL_NAME];
    const next = shouldActivate
      ? [...activeTools, ...own.filter((t) => !activeTools.includes(t))]
      : activeTools.filter((t: string) => !own.includes(t));
    if (next.length !== activeTools.length) pi.setActiveTools(next);
  };

  // The model sees the pruning guidance only while it can call context_prune. Another extension's
  // before_agent_start may set the active tools first (load order), so this reads them at use time.
  const pruneToolActive = () =>
    currentConfig.value.enabled &&
    currentConfig.value.pruneOn === "agentic-auto" &&
    pi.getActiveTools().includes(CONTEXT_PRUNE_TOOL_NAME);

  // Folding is offered on the same terms, by its own tool: a host may give one without the other.
  const foldToolActive = () =>
    currentConfig.value.enabled &&
    currentConfig.value.pruneOn === "agentic-auto" &&
    pi.getActiveTools().includes(CONTEXT_FOLD_TOOL_NAME);

  // ── session_start: restore config + index + stats ────────────────────────────────
  pi.on("session_start", async (_event, ctx) => {
    // A new session may have another cwd: load its config afresh.
    configLoad = undefined;
    await ensureConfig(ctx);

    // Rebuild in-memory index, stats accumulator and prune frontier from persisted session entries
    hydrateFromSession(ctx);

    // Clear any batches queued before the session reload
    pendingBatches.length = 0;

    // Update footer status
    setPruneStatusWidget(ctx, currentConfig.value, statsAccum.getStats());

    if (currentConfig.value.showStartupNotice) {
      ctx.ui.notify(
        `pruner loaded — pruning ${currentConfig.value.enabled ? "ON" : "OFF"} | model: ${formatSummarizerModel(currentConfig.value.summarizerModel)}`,
        "info"
      );
    }

    // Without the global file the defaults leave pruning silently off, and a long session resends its whole
    // history. User-only notice: nothing reaches the session or the model's context.
    const isOffForMissingSettings = !hasGlobalSettingsFile() && !currentConfig.value.enabled;
    if (isOffForMissingSettings) {
      ctx.ui.notify(
        `pruner: pruning is OFF because its settings file is missing — expected at ${SETTINGS_PATH}. Run /pruner on to create it.`,
        "warning"
      );
    }
  });

  // Rebuild index and stats after tree navigation too (branch may have different history)
  pi.on("session_tree", async (_event, ctx) => {
    hydrateFromSession(ctx);
    // Pending batches belong to the old branch — discard them
    pendingBatches.length = 0;
  });

  // ── turn_end: capture batch, flush immediately or queue ──────────────────
  pi.on("turn_end", async (event, ctx) => {
    if (!currentConfig.value.enabled) return;

    const hasToolResults = event.toolResults && event.toolResults.length > 0;

    if (!hasToolResults) {
      // Text-only final turns are handled by message_end in agent-message mode.
      // In print mode, turn_end can fire after session shutdown, so do not start
      // deferred LLM work from this late lifecycle event.
      return;
    }

    const capturedBatch = captureBatch(
      event.message,
      event.toolResults,
      event.turnIndex,
      Date.now()
    );
    const batch = trimBatchToPendingRange({
      ...capturedBatch,
      // Do not summarize the pruner's own housekeeping tool result. Otherwise
      // agentic-auto mode can queue the context_prune result and try to flush it
      // during agent_end, when Pi may already have invalidated the extension ctx.
      toolCalls: capturedBatch.toolCalls.filter((tc) => tc.toolName !== CONTEXT_PRUNE_TOOL_NAME),
    });
    if (!batch) return;

    pendingBatches.push(batch);

    if (currentConfig.value.pruneOn === "every-turn") {
      await flushPending(ctx, { delivery: "session" });
    } else {
      // Let the user know a batch is queued
      const n = pendingBatches.length;
      let trigger: string;
      switch (currentConfig.value.pruneOn) {
        case "on-context-tag":
          trigger = "next context_checkpoint";
          break;
        case "agent-message":
          trigger = "agent's next text response";
          break;
        case "agentic-auto":
          trigger = "agent calling context_prune";
          break;
        default:
          trigger = "/pruner now";
          break;
      }
      if (currentConfig.value.showPruneStatusLine) {
        setPruneStatusWidget(ctx, currentConfig.value, pendingTurnsText(currentConfig.value, n), statsAccum.getStats());
        safeNotify(
          ctx,
          `${pruneStatusText(currentConfig.value, undefined, pendingTurnsText(currentConfig.value, n))} — will summarize on ${trigger}`,
          "info"
        );
      }
    }
  });

  // ── tool_execution_end: flush when context_checkpoint (or legacy context_tag) fires ──
  pi.on("tool_execution_end", async (event, ctx) => {
    if (!(CONTEXT_TAG_TOOL_NAMES as readonly string[]).includes(event.toolName)) return;
    if (!currentConfig.value.enabled) return;
    if (currentConfig.value.pruneOn !== "on-context-tag") return;
    await flushPending(ctx, { delivery: "runtime" });
  });

  // ── message_end: flush after the final assistant response in agent-message mode ──
  // A final assistant message is the earliest reliable boundary where the agent has
  // finished using the raw tool results. flushPending captures the SessionManager
  // before awaiting summarization so print-mode shutdown cannot invalidate the
  // persistence path while the summarizer model is running.
  pi.on("message_end", async (event, ctx) => {
    if (!currentConfig.value.enabled) return;
    if (currentConfig.value.pruneOn !== "agent-message") return;
    if (!isFinalAssistantMessage(event.message)) return;
    await flushPending(ctx, { delivery: "session" });
  });

  // ── agent_end: last-chance cleanup only ─────────────────────────────────────
  // agent-message normally flushes on message_end. By agent_end, print-mode Pi may
  // already be disposing the session, so avoid starting a best-effort LLM call here.
  pi.on("agent_end", async (_event, ctx) => {
    if (!currentConfig.value.enabled) return;
    if (pendingBatches.length === 0) return;
    setPruneStatusWidget(ctx, currentConfig.value, pendingTurnsText(currentConfig.value, pendingBatches.length), statsAccum.getStats());
  });

  // ── context: prune summarized tool results from next LLM call ─────────────
  pi.on("context", async (event, ctx) => {
    await ensureConfig(ctx);
    if (!currentConfig.value.enabled) return undefined;

    // A turn can start before our session_start handler has run (see hydrateFromSession).
    if (!hydrated) hydrateFromSession(ctx);

    const indexEmpty = indexer.getIndex().size === 0;
    let messages = event.messages;
    let changed = false;
    const waiting = foldsWaiting(messages);

    // Folded topics first: their turns, pruned summaries included, leave the request as one block each.
    const folded = stripFoldArguments(applyFolds(messages));
    if (folded !== messages) {
      messages = folded;
      changed = true;
    }
    if (foldToolActive()) {
      // No fold note while folds wait for the next user message: the token count drops only then.
      const tagged = annotateFoldNote(tagTurns(messages, turnNumbers(ctx.sessionManager.getBranch())), waiting ? null : ctx.getContextUsage?.()?.tokens);
      if (tagged !== messages) {
        messages = tagged;
        changed = true;
      }
    }

    if (!indexEmpty) {
      const pruned = pruneMessages(messages, indexer);
      if (pruned !== messages) {
        messages = pruned;
        changed = true;
      }
    }

    // Refs, reminder and prompt only reach a model that can call context_prune: a host (e.g. the agent
    // factory) may hide the tool from some roles, and they must not learn about it.
    const canPrune = pruneToolActive();

    // Tag each pending result with the ref it will get when pruned, so a summary the model writes can cite it.
    if (canPrune) {
      const pendingIds = capturePendingBatches(ctx).flatMap((batch) => batch.toolCalls.map((tc) => tc.toolCallId));
      const tagged = annotateWithRefs(messages, indexer.previewRefs(pendingIds));
      if (tagged !== messages) {
        messages = tagged;
        changed = true;
      }
    }

    // Append a small `<pruner-note>` to a few user messages (turn starts), at positions that
    // never move (see src/reminder.ts), telling the model how many unpruned
    // tool calls are sitting in context. Only active in
    // agentic-auto mode (where the LLM itself decides when to call
    // context_prune) and only when the user has the reminder enabled.
    if (canPrune && currentConfig.value.remindUnprunedCount) {
      const annotated = annotateWithUnprunedCount(messages, indexer);
      if (annotated !== messages) {
        messages = annotated;
        changed = true;
      }
    }

    if (!changed) return undefined;
    return { messages };
  });

  // ── before_agent_start: inject system prompt for agentic-auto mode ───────────
  pi.on("before_agent_start", async (event, ctx) => {
    await ensureConfig(ctx);
    const parts = [pruneToolActive() ? AGENTIC_AUTO_SYSTEM_PROMPT : "", foldToolActive() ? FOLD_SYSTEM_PROMPT : ""].filter(Boolean);
    if (parts.length === 0) return undefined;
    return { systemPrompt: [event.systemPrompt ?? "", ...parts].join("\n\n") };
  });

  // ── session_before_compact: folding replaces Pi's compaction ───────────────
  // Threshold and manual compaction are cancelled while the model can fold. Overflow recovery is left to Pi: a
  // cancelled overflow compaction fails the turn instead of retrying it.
  pi.on("session_before_compact", async (event, ctx) => {
    if (!foldToolActive() || event.reason === "overflow") return undefined;
    safeNotify(ctx, "pruner: compaction replaced by context_fold; ask the agent to fold finished topics", "info");
    return { cancel: true };
  });

  // ── Register context_tree_query tool ──────────────────────────────────────
  registerQueryTool(pi, indexer);
  registerFoldTool(pi);

  // ── Register context_prune tool (always registered, activated only in agentic-auto mode) ──
  registerContextPruneTool(pi, (ctx, options) => flushPending(ctx, { delivery: "runtime", ...options }));

  // ── Register /pruner command + summary message renderer ────────────
  registerCommands(pi, currentConfig, flushPending, capturePendingBatches, syncToolActivation, () => statsAccum.getStats(), indexer);
}
