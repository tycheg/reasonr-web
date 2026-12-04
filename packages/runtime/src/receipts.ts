// UI receipts (pilot plan F16): what reached the user — an error or a
// notification shown, a screen opened. The UI test runner reads them in the
// page (window.__reasonr.receipts) to check that the user got what the
// engine sent; an app whose manifest asks for them also sends them to the
// engine in batches (POST /app/{App}/_receipts), for metrics now and
// product analytics later.

/** A receipt: its kind, the name of what was shown and when. */
export interface Receipt {
  kind: "error" | "notification" | "screen";
  name: string;
  at: number;
}

type Hooks = { receipts?: Receipt[] };

let sink: ((batch: Receipt[]) => void) | null = null;
let queue: Receipt[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

/** receipt records that something reached the user. */
export function receipt(kind: Receipt["kind"], name: string): void {
  const r: Receipt = { kind, name, at: Date.now() };
  const w = window as unknown as { __reasonr?: Hooks & { inputs: Record<string, unknown> } };
  w.__reasonr ??= { inputs: {} };
  (w.__reasonr.receipts ??= []).push(r);
  if (!sink) return;
  queue.push(r);
  // A batch a second at most: a screen's receipts go in one request.
  timer ??= setTimeout(flush, 1000);
}

function flush() {
  timer = undefined;
  const batch = queue;
  queue = [];
  if (batch.length && sink) sink(batch);
}

/** sendReceipts sets where the batches go; null — they stay in the page. */
export function sendReceipts(to: ((batch: Receipt[]) => void) | null): void {
  sink = to;
  if (!to) queue = [];
}
