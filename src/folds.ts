/**
 * Conversation folding: the session model replaces finished topics of the conversation with summaries it writes
 * itself, in at most two tiers.
 *
 * - A turn is one user message plus everything up to the next user message. Turns are numbered q1, q2, … in the
 *   order of the user messages on the current branch; the context pass tags each user message with `[turn qN]` so
 *   the model can name ranges. A tag never changes once shown, so the prompt-cache prefix stays stable.
 * - A fold covers whole turns `from`..`to`: a "qa" fold covers raw turns only, an "epoch" covers whole qa folds
 *   (its children) plus raw turns. An epoch never covers an epoch: two tiers at most.
 * - A fold is a hidden custom message (`context-fold`) whose details hold title, summary, ledger and range. The
 *   session file keeps every original; only the request copy is rewritten: the covered turns become one message.
 * - The ledger holds decisions and user constraints verbatim. Code copies it forward into an epoch unchanged; a
 *   later fold may mark entries as superseded, and superseded entries are dropped wherever they appear.
 * - Folds sit on the branch they were made on: the context pass reads them from the request's own messages.
 */

import { Type } from "typebox";
import { truncateHead, DEFAULT_MAX_BYTES, DEFAULT_MAX_LINES } from "@earendil-works/pi-coding-agent";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export const CONTEXT_FOLD_TOOL_NAME = "context_fold";
export const CUSTOM_TYPE_FOLD = "context-fold";
/** The newest user turns are never folded: they hold the task in progress. */
export const FOLD_RAW_TURNS = 4;
/** Above this many context tokens the model is asked to fold finished topics. */
export const FOLD_THRESHOLD_TOKENS = 200_000;
/** Epoch summaries beyond this many characters, oldest first, shrink to title and ledger. */
export const FOLD_EPOCH_BUDGET_CHARS = 60_000;

export interface LedgerEntry {
  id: string;
  text: string;
}

export interface FoldDetails {
  id: string;
  kind: "qa" | "epoch";
  title: string;
  summary: string;
  ledger: LedgerEntry[];
  supersedes: string[];
  /** Timestamps of the first and the last user message the fold covers. */
  fromTs: number;
  toTs: number;
  /** Turn numbers at fold time, for display; the timestamps are the identity. */
  fromTurn: number;
  toTurn: number;
  /** Fold ids an epoch covers. */
  children: string[];
  /** Characters of the covered turns in the request, and of the text that replaces them. */
  beforeChars?: number;
  afterChars?: number;
}

const isUser = (message: any) => message?.role === "user";
const isFold = (message: any) => message?.role === "custom" && message.customType === CUSTOM_TYPE_FOLD;

/** Turn numbers by user-message timestamp, in branch order. */
export function turnNumbers(branch: any[]): Map<number, number> {
  const numbers = new Map<number, number>();
  for (const entry of branch) {
    if (entry?.type === "message" && isUser(entry.message)) numbers.set(entry.message.timestamp, numbers.size + 1);
  }
  return numbers;
}

/**
 * Folds carried by fold-message details, oldest first. One message holds every fold of one call (`{folds: [...]}`);
 * older sessions hold one fold per message. A later fold with the same id replaces an earlier one: sessions written
 * while folds were steered one by one could plan the same ids twice, and the later plan is the consistent one.
 */
export function foldsOf(detailsList: any[]): FoldDetails[] {
  const byId = new Map<string, FoldDetails>();
  for (const details of detailsList) {
    const folds = Array.isArray(details?.folds) ? details.folds : details ? [details] : [];
    for (const fold of folds) {
      if (typeof fold?.id !== "string") continue;
      byId.delete(fold.id);
      byId.set(fold.id, fold as FoldDetails);
    }
  }
  return [...byId.values()];
}

/** Every fold on the branch, oldest first. */
export function foldsOnBranch(branch: any[]): FoldDetails[] {
  return foldsOf(branch.filter((entry) => entry?.type === "custom_message" && entry.customType === CUSTOM_TYPE_FOLD).map((entry) => entry.details));
}

/** Folds no epoch covers, ordered by their first turn. */
export function topLevel(folds: FoldDetails[]): FoldDetails[] {
  const covered = new Set(folds.flatMap((fold) => fold.children));
  return folds.filter((fold) => !covered.has(fold.id)).sort((a, b) => a.fromTs - b.fromTs);
}

const supersededIds = (folds: FoldDetails[]) => new Set(folds.flatMap((fold) => fold.supersedes ?? []));

/** The text that stands in for a fold's turns in the request. */
export function foldText(fold: FoldDetails, superseded: Set<string>, brief = false): string {
  const ledger = fold.ledger.filter((entry) => !superseded.has(entry.id));
  const range = fold.fromTurn === fold.toTurn ? `q${fold.fromTurn}` : `q${fold.fromTurn}–q${fold.toTurn}`;
  const lines = [`<context-fold id="${fold.id}" turns="${range}">`, `## ${fold.title}`];
  if (!brief) lines.push(fold.summary.trim());
  if (ledger.length > 0) lines.push("Ledger:", ...ledger.map((entry) => `- [${entry.id}] ${entry.text}`));
  lines.push(`(Folded. context_tree_query(["${fold.id}"]) unfolds it one level.)`, "</context-fold>");
  return lines.join("\n");
}

const textOf = (message: any): string => {
  if (typeof message?.content === "string") return message.content;
  if (!Array.isArray(message?.content)) return "";
  return message.content.map((block: any) => (block?.type === "text" ? block.text : block?.type === "toolCall" ? JSON.stringify(block.arguments ?? {}) : block?.thinking ?? "")).join("\n");
};

export const charsOf = (messages: any[]) => messages.reduce((sum, message) => sum + textOf(message).length, 0);

const lastUserIndex = (messages: any[]) => {
  for (let i = messages.length - 1; i >= 0; i--) if (isUser(messages[i])) return i;
  return -1;
};

/** True when a fold was written after the latest user message, so it applies only with the next one. */
export const foldsWaiting = (messages: any[]) => {
  const lastUser = lastUserIndex(messages);
  return messages.some((message, i) => isFold(message) && i > lastUser);
};

/**
 * Rewrites the request: each top-level fold's turns become one user message with its text, and the fold messages
 * themselves leave their own position. Folds whose first or last user message is not in the request (an older
 * compaction cut it) are skipped. Returns `messages` unchanged when there is nothing to fold.
 */
export function applyFolds(messages: any[]): any[] {
  // Folds written after the latest user message wait for the next one: applying them mid-turn would change the
  // request prefix on every fold call, each a cache rebuild. All of a turn's folds land together with the next prompt.
  const lastUser = lastUserIndex(messages);
  const folds = foldsOf(messages.filter((message, i) => isFold(message) && i < lastUser).map((message) => message.details));
  if (folds.length === 0) {
    if (!messages.some(isFold)) return messages;
    return withoutTrailingAssistant(messages.filter((message) => !isFold(message)), messages);
  }
  const superseded = supersededIds(folds);
  const shown = topLevel(folds);

  // The oldest epochs beyond the budget shrink to title and ledger.
  const brief = new Set<string>();
  let epochChars = 0;
  for (const fold of [...shown].reverse()) {
    if (fold.kind !== "epoch") continue;
    epochChars += fold.summary.length;
    if (epochChars > FOLD_EPOCH_BUDGET_CHARS) brief.add(fold.id);
  }

  const userAt = new Map<number, number>();
  messages.forEach((message, i) => {
    if (isUser(message)) userAt.set(message.timestamp, i);
  });
  const userIndices = [...userAt.values()].sort((a, b) => a - b);

  const replace = new Map<number, { end: number; fold: FoldDetails }>();
  for (const fold of shown) {
    const start = userAt.get(fold.fromTs);
    const last = userAt.get(fold.toTs);
    if (start === undefined || last === undefined || last < start) continue;
    const end = userIndices.find((i) => i > last);
    if (end === undefined) continue;
    replace.set(start, { end, fold });
  }

  const out: any[] = [];
  for (let i = 0; i < messages.length; i++) {
    const span = replace.get(i);
    if (span) {
      out.push({ role: "user", content: [{ type: "text", text: foldText(span.fold, superseded, brief.has(span.fold.id)) }], timestamp: span.fold.fromTs });
      i = span.end - 1;
      continue;
    }
    if (!isFold(messages[i])) out.push(messages[i]);
  }
  return withoutTrailingAssistant(out, messages);
}

/**
 * A request must not end with an assistant message (Anthropic rejects it as prefill). That happens when a fold
 * message was the last one; keep a short user stand-in for it.
 */
function withoutTrailingAssistant(out: any[], messages: any[]): any[] {
  if (out.at(-1)?.role === "assistant" && isFold(messages.at(-1))) {
    out.push({ role: "user", content: [{ type: "text", text: "(Context folded.)" }], timestamp: messages.at(-1).timestamp });
  }
  return out;
}

/** Appends `[turn qN]` to each user message of the request. */
export function tagTurns(messages: any[], numbers: Map<number, number>): any[] {
  let changed = false;
  const out = messages.map((message) => {
    if (!isUser(message)) return message;
    const turn = numbers.get(message.timestamp);
    if (!turn) return message;
    changed = true;
    const tag = { type: "text", text: `[turn q${turn}]` };
    const content = typeof message.content === "string" ? [{ type: "text", text: message.content }, tag] : [...(message.content ?? []), tag];
    return { ...message, content };
  });
  return changed ? out : messages;
}

/** Drops the summaries from context_fold calls: the fold message carries them, once. */
export function stripFoldArguments(messages: any[]): any[] {
  let changed = false;
  const out = messages.map((message) => {
    if (message?.role !== "assistant" || !Array.isArray(message.content)) return message;
    let blockChanged = false;
    const content = message.content.map((block: any) => {
      if (block?.type !== "toolCall" || block.name !== CONTEXT_FOLD_TOOL_NAME || Object.keys(block.arguments ?? {}).length === 0) return block;
      blockChanged = true;
      return { ...block, arguments: {} };
    });
    if (!blockChanged) return message;
    changed = true;
    return { ...message, content };
  });
  return changed ? out : messages;
}

/** Asks for a fold when the context is above the threshold, on the newest user message or tool result. */
export function annotateFoldNote(messages: any[], tokens: number | null | undefined, threshold = FOLD_THRESHOLD_TOKENS): any[] {
  if (!tokens || tokens < threshold || messages.length === 0) return messages;
  const last = messages[messages.length - 1];
  if (!(isUser(last) || last?.role === "toolResult")) return messages;
  const note = {
    type: "text",
    text: `<fold-note>Context holds about ${Math.round(tokens / 1000)}k tokens, above the fold threshold of ${Math.round(threshold / 1000)}k. At the next task boundary, fold the finished topics before the last ${FOLD_RAW_TURNS} turns with context_fold.</fold-note>`,
  };
  const content = typeof last.content === "string" ? [{ type: "text", text: last.content }, note] : [...last.content, note];
  return [...messages.slice(0, -1), { ...last, content }];
}

export interface FoldRequest {
  title: string;
  from: string;
  to: string;
  summary: string;
  ledger?: string[];
  supersedes?: string[];
}

/**
 * Checks fold requests against the branch and turns them into fold details, or returns why not. All requests of one
 * call are checked together: either all are made or none.
 */
export function planFolds(
  branch: any[],
  requests: FoldRequest[],
  entries: any[] = branch,
  pending: FoldDetails[] = [],
): { folds: FoldDetails[] } | { error: string } {
  const numbers = turnNumbers(branch);
  const timestamps = [...numbers.keys()];
  const total = timestamps.length;
  const lastFoldable = total - FOLD_RAW_TURNS;
  // Folds made earlier in this run whose message has not reached the session yet count as made.
  const existing = foldsOf([...foldsOnBranch(branch), ...pending]);
  const current = topLevel(existing);
  const turnOf = (ts: number) => numbers.get(ts) ?? 0;
  const ledgerIds = new Set(existing.flatMap((fold) => fold.ledger.map((entry) => entry.id)));
  let nextFold = Math.max(0, ...foldsOf([...foldsOnBranch(entries), ...pending]).map((fold) => Number(fold.id.slice(1)) || 0)) + 1;
  let nextLedger = Math.max(0, ...[...ledgerIds].map((id) => Number(id.slice(1)) || 0)) + 1;

  const parse = (ref: string) => {
    const match = /^q?(\d+)$/.exec(String(ref).trim());
    return match ? Number(match[1]) : NaN;
  };

  const planned: FoldDetails[] = [];
  const taken: Array<[number, number]> = [];
  for (const request of requests) {
    const from = parse(request.from);
    const to = parse(request.to);
    const label = `"${request.title}"`;
    if (!request.title?.trim() || !request.summary?.trim()) return { error: `${label}: title and summary are required` };
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > total || from > to) {
      return { error: `${label}: ${request.from}–${request.to} is not a turn range on this branch (q1–q${total})` };
    }
    if (to > lastFoldable) return { error: `${label}: the last ${FOLD_RAW_TURNS} turns stay raw; fold up to q${Math.max(0, lastFoldable)} at most` };
    if (taken.some(([a, b]) => from <= b && to >= a)) return { error: `${label}: overlaps another fold of this call` };
    taken.push([from, to]);

    const children: FoldDetails[] = [];
    for (const fold of current) {
      const a = turnOf(fold.fromTs);
      const b = turnOf(fold.toTs);
      if (b < from || a > to) continue;
      if (a < from || b > to) return { error: `${label}: cuts through fold ${fold.id} "${fold.title}" (q${a}–q${b}); cover it whole or not at all` };
      if (fold.kind === "epoch") return { error: `${label}: covers epoch ${fold.id} "${fold.title}"; folds go two tiers deep at most` };
      children.push(fold);
    }

    const superseded = (request.supersedes ?? []).map((id) => String(id).trim()).filter(Boolean);
    const unknown = superseded.filter((id) => !ledgerIds.has(id));
    if (unknown.length > 0) return { error: `${label}: unknown ledger entries ${unknown.join(", ")}` };

    // An epoch copies its children's ledgers forward unchanged; the model only adds new entries.
    const inherited = children.flatMap((child) => child.ledger);
    const added = (request.ledger ?? []).map((text) => String(text).trim()).filter(Boolean).map((text) => ({ id: `L${nextLedger++}`, text }));
    planned.push({
      id: `f${nextFold++}`,
      kind: children.length > 0 ? "epoch" : "qa",
      title: request.title.trim(),
      summary: request.summary.trim(),
      ledger: [...inherited, ...added],
      supersedes: superseded,
      fromTs: timestamps[from - 1],
      toTs: timestamps[to - 1],
      fromTurn: from,
      toTurn: to,
      children: children.map((child) => child.id),
    });
  }
  return { folds: planned };
}

/** The messages a fold covers on the branch: its first user message up to the next user message after its last. */
export function coveredMessages(branch: any[], fold: FoldDetails): any[] {
  const messages = branch.filter((entry) => entry?.type === "message").map((entry) => entry.message);
  const start = messages.findIndex((message) => isUser(message) && message.timestamp === fold.fromTs);
  const last = messages.findIndex((message) => isUser(message) && message.timestamp === fold.toTs);
  if (start < 0 || last < start) return [];
  const end = messages.findIndex((message, i) => i > last && isUser(message));
  return messages.slice(start, end < 0 ? messages.length : end);
}

/** A fold unfolded one level: an epoch lists its children and raw turns, a qa fold its turns as text. */
export function unfold(branch: any[], id: string): string | undefined {
  const folds = foldsOnBranch(branch);
  const fold = folds.find((candidate) => candidate.id === id);
  if (!fold) return undefined;
  const superseded = supersededIds(folds);
  const children = fold.children.map((child) => folds.find((candidate) => candidate.id === child)).filter(Boolean) as FoldDetails[];
  const numbers = turnNumbers(branch);
  const lines = [`## ${fold.id} ${fold.kind}: ${fold.title} (q${fold.fromTurn}–q${fold.toTurn})`];
  const childTurns = new Set<number>();
  for (const child of children) {
    lines.push(foldText(child, superseded));
    for (let q = child.fromTurn; q <= child.toTurn; q++) childTurns.add(q);
  }
  for (const message of coveredMessages(branch, fold)) {
    if (isUser(message)) {
      const q = numbers.get(message.timestamp) ?? 0;
      if (childTurns.has(q)) continue;
      lines.push(`### q${q} user`, textOf(message));
      continue;
    }
    const q = [...numbers.entries()].filter(([ts]) => ts <= (message.timestamp ?? 0)).pop()?.[1] ?? 0;
    if (childTurns.has(q)) continue;
    if (message.role === "assistant" && Array.isArray(message.content)) {
      const text = message.content.filter((block: any) => block?.type === "text").map((block: any) => block.text).join("\n").trim();
      const calls = message.content.filter((block: any) => block?.type === "toolCall").map((block: any) => block.name);
      if (text) lines.push("assistant:", text);
      if (calls.length > 0) lines.push(`(tool calls: ${calls.join(", ")})`);
    }
  }
  const truncated = truncateHead(lines.join("\n\n"), { maxLines: DEFAULT_MAX_LINES, maxBytes: DEFAULT_MAX_BYTES });
  return truncated.truncated ? `${truncated.content}\n[Output truncated: ${truncated.outputLines}/${truncated.totalLines} lines shown]` : truncated.content;
}

export const FOLD_SYSTEM_PROMPT = `[Context Fold]
context_fold replaces finished topics of this conversation with summaries you write yourself. Every user message ends with its turn ref \`[turn qN]\`.

When to fold:
- When a <fold-note> says the context is above the threshold, or when the user asks. Not on your own otherwise: each fold costs a prompt-cache rebuild from its first turn.
- Folds apply with the user's next message, all of a turn's folds together: the context stays unchanged until then, so do not fold again or check whether it worked.
- Fold everything finished before the last ${FOLD_RAW_TURNS} turns in one call, one fold per topic. A topic is a broad task, e.g. "Deciding frameworks and database", not a single question.
- A fold that covers earlier folds whole becomes an epoch: it nests them, e.g. "First iteration canvas feature". Epochs are never folded again.

What a fold holds:
- title: the topic.
- summary: what happened and where it ended, for a reader who was not there: plain words, no private shorthand. Keep exact paths, values and open questions. When something changed during the topic, state where it ended.
- ledger: decisions and the user's constraints, one per entry, in the user's words where they gave them ("use X, never Y"). Ledger entries are never summarized again; an epoch carries its children's ledgers forward on its own, so pass only new entries.
- supersedes: ids of earlier ledger entries a new decision replaces, e.g. ["L3"].

Folded turns show as <context-fold> blocks. context_tree_query with a fold id unfolds it one level.`;

export function registerFoldTool(pi: ExtensionAPI): void {
  // Folds sent but not yet on the branch: a second call before the first message lands must not reuse their ids.
  let pending: FoldDetails[] = [];
  pi.registerTool({
    name: CONTEXT_FOLD_TOOL_NAME,
    label: "Fold Context",
    description:
      "Replace finished topics of the conversation with summaries you write. Each fold covers whole turns from..to " +
      "(turn refs qN); a fold over earlier folds becomes an epoch. Originals stay in the session; context_tree_query unfolds a fold by its id.",
    promptSnippet: "Fold finished conversation topics into summaries you write",
    parameters: Type.Object({
      folds: Type.Array(
        Type.Object({
          title: Type.String({ description: "The topic, e.g. \"Deciding frameworks and database\"" }),
          from: Type.String({ description: "First turn, e.g. \"q1\"" }),
          to: Type.String({ description: "Last turn, e.g. \"q8\"" }),
          summary: Type.String({ description: "What happened and where it ended" }),
          ledger: Type.Optional(Type.Array(Type.String(), { description: "New decisions and user constraints, verbatim" })),
          supersedes: Type.Optional(Type.Array(Type.String(), { description: "Ledger ids a new decision replaces" })),
        }),
        { description: "One fold per topic, all in one call" },
      ),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
      const branch = ctx.sessionManager.getBranch();
      const entries = ctx.sessionManager.getEntries?.() ?? branch;
      const landed = new Set(foldsOnBranch(entries).map((fold) => fold.id));
      pending = pending.filter((fold) => !landed.has(fold.id));
      const plan = planFolds(branch, params.folds ?? [], entries, pending);
      if ("error" in plan) {
        return { content: [{ type: "text", text: `Nothing folded: ${plan.error}.` }], details: { ok: false, error: plan.error } };
      }
      for (const fold of plan.folds) {
        fold.beforeChars = charsOf(coveredMessages(branch, fold));
        fold.afterChars = foldText(fold, new Set()).length;
      }
      pending.push(...plan.folds);
      // One message for the whole call: Pi delivers one steer per LLM call, so a message per fold would land over
      // several calls, each one a new request prefix and a cache rebuild.
      const ids = plan.folds.map((fold) => fold.id).join(", ");
      pi.sendMessage({ customType: CUSTOM_TYPE_FOLD, content: `[folded ${ids}]`, display: false, details: { folds: plan.folds } }, { deliverAs: "steer" });
      const listed = plan.folds.map((fold) => `${fold.id} ${fold.kind} q${fold.fromTurn}–q${fold.toTurn} "${fold.title}"`).join("; ");
      return {
        content: [{ type: "text", text: `Folded ${listed}. The folds apply with the user's next message, together with any others from this turn; the context stays as it is until then.` }],
        details: { ok: true, folds: plan.folds },
      };
    },
  });
}
