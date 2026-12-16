---
name: codemode-investigations
description: "Neuro-symbolic Heavy Mode investigations in Vision (Indra): bundle whole conversations or daily trails in indra.sql, triage and score with JEV Fast Decisions (decide.filter/choice/score/many), extract verbatim quotes and typed series with Flash (semantic.extract), then run pure-JS math (cohortDiff, spearmanLag, changePoints, personal_world_model) and raw-record falsification. Load BEFORE writing your first query whenever a request asks why, what changed, unresolved deals/tensions, bottlenecks/trends/correlations across apps, or spans >30 records."
---

# Neuro-Symbolic Heavy Mode Investigations

**Violating the letter of these gates is violating the spirit:** eyeballing 20 isolated rows or reporting raw SQL counts is anecdote, not intelligence. Combine **MIT's 4 RLM habits** with **neuro-symbolic math**: SQL to **window & bundle whole structures**, JEV + Flash to **triage & extract**, a 25-item sample to **calibrate**, pure-JS math to **compute**, and raw top-hit verification to **falsify**.

## Verified Runtime API & Physics

Dry-run substantial scripts with `execute({ code, check: true })` (TypeScript `checkJs` + `strictNullChecks`):

```ts
type PickFn<T> = (item: T, index: number) => unknown;
type PickOrJevOptions<T> = PickFn<T> | { pick?: PickFn<T>; detailed?: false };
type DetailedJevOptions<T> = { pick?: PickFn<T>; detailed: true };
type JevChoiceInput = readonly string[] | Record<string, string>;
type JevScoreRubric = readonly string[] | Record<string, string> | { min: number; max: number };
type JevDetailedChoice = { value: string; choice: string; confidence: number | null; probabilities: Record<string, number> | null };
type JevDetailedScore = { value: number; score: number; level: string | null; confidence: number | null; probabilities: Record<string, number> | null };
type JevHeadSpec = string | { type?: "choice" | "score" | "noul" | "boolean"; question?: string; instructions?: string; options?: JevChoiceInput; rubric?: JevScoreRubric; criteria?: JevChoiceInput | readonly string[]; threshold?: number };

declare const indra: {
  sql(sql: string, params?: readonly (string | number | boolean | null)[], options?: { pageSize?: number; offset?: number; timeoutMs?: number; all?: boolean; maxRows?: number }): Promise<Record<string, any>[]>;
  search(input: { sql: string; params?: readonly (string | number | boolean | null)[]; pageSize?: number; offset?: number } | { query: string; sources?: readonly string[]; limit?: number }): Promise<any>;
  actions(input?: { operation?: "find" | "list" | "lookup"; scope?: "available" | "all"; source?: string; query?: string; name?: string; limit?: number }): Promise<any>;
  action(input: { name: string; params: Record<string, unknown>; source?: string; operationId?: string }): Promise<any>;
  settings(input: { what: string; about?: string; id?: string; enabled?: boolean; limit?: number; offset?: number }): Promise<any>;
};
declare const decide: {
  /** Binary JEV screening (~0.1s/item); returns boolean[] (use decide.filter to return matching items T[]). */
  <T = unknown>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<boolean[]>;
  classify<T = unknown>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<boolean[]>;
  filter<T>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<T[]>;
  choice<T = unknown>(question: string, options: JevChoiceInput, items: readonly T[], optionsObj: DetailedJevOptions<T>): Promise<JevDetailedChoice[]>;
  choice<T = unknown>(question: string, options: JevChoiceInput, items: readonly T[], pickOrOptions?: PickOrJevOptions<T>): Promise<string[]>;
  score<T = unknown>(question: string, rubric: JevScoreRubric, items: readonly T[], optionsObj: DetailedJevOptions<T>): Promise<JevDetailedScore[]>;
  score<T = unknown>(question: string, rubric: JevScoreRubric, items: readonly T[], pickOrOptions?: PickOrJevOptions<T>): Promise<number[]>;
  many<T = unknown, H extends Record<string, JevHeadSpec> = Record<string, JevHeadSpec>>(heads: H, items: readonly T[], pickOrOptions?: PickOrJevOptions<T> | DetailedJevOptions<T>): Promise<({ [K in keyof H]: any } & Record<string, any>)[]>;
  questions<T = unknown, H extends Record<string, JevHeadSpec> = Record<string, JevHeadSpec>>(heads: H, items: readonly T[], pickOrOptions?: PickOrJevOptions<T> | DetailedJevOptions<T>): Promise<({ [K in keyof H]: any } & Record<string, any>)[]>;
};
declare const semantic: {
  classify<T = unknown>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<boolean[]>;
  decide<T = unknown>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<boolean[]>;
  filter<T>(question: string, items: readonly T[], pick?: PickFn<T>): Promise<T[]>;
  choice: typeof decide.choice;
  score: typeof decide.score;
  many: typeof decide.many;
  questions: typeof decide.questions;
  extract<T = unknown>(instruction: string, items: readonly T[], schema: Record<string, any>, pickOrOptions?: PickFn<T> | { pick?: PickFn<T>; batchSize?: number }): Promise<Record<string, any>[]>;
};
declare const execution: { progress(v: unknown): Promise<void>; checkpoint(v: unknown): Promise<void>; };
```

### Picking JEV Fast Decisions vs. Flash `semantic.extract`

| Need | Best Helper | Why |
| --- | --- | --- |
| Binary keep/drop filter over 20–5,000+ bundles | `decide.filter(q, items, pick)` | ~0.1s/item JEV probability; zero batch-boundary drift. |
| Categorize into 2–64 mutually exclusive buckets | `decide.choice(q, options, items, pick)` | Exact token-distribution probabilities (`{ detailed: true }`). |
| Rate urgency, conviction, or firefighting on one scale | `decide.score(q, rubric, items, pick)` | 2–10 rubric tiers -> continuous score; **immune to batch drift**. |
| Screen + categorize + score simultaneously | `decide.many({ actionable, category, urgency }, items, pick)` | Up to **8 decision heads in one ~0.1s/item forward pass**. |
| Pull verbatim quotes, people names, or free text | `semantic.extract(instr, items, schema, pick)` | Generative Flash extraction for open strings/arrays on narrowed sets. |

**Runtime physics:**
- **Unlimited items & 5-minute live-progress foreground:** No 1,000-item cliff. Foreground `execute()` defaults to **5 min (`300,000ms`)** and streams live MCP `notifications/progress` frames (resetting client timers); timeouts retain `[progress before timeout]` and `[console before timeout]`. For multi-minute sweeps, pass `background: true` and block cleanly with `execution({ operation: "wait", taskId, waitMs: 25000 })` (max `30000`).
- **Envelope-aware `semantic.extract`:** Pass your full array to **one** `semantic.extract(...)` call—the runtime packs under 96 KiB, runs 4 workers with retry, and auto-bisects oversized batches. When extracting numeric scores inside `semantic.extract`, pin discrete enums (`[0,1,2,3,4,5]`) and shuffle longitudinal rows across batches.
- **Keep `mode` omitted** (`mode: "code"` disables `decide`/`semantic`). Fail loud on provider errors—never catch errors into `false`.
- **World Model:** When `personal_world_model` appears in `tools/list`, call `operation: "flow_state" | "next_context" | "omissions" | "simulate" | "status"` for baselines and overdue follow-ups.

## Phase 1: Inspect, Window & Bundle by Structure

1. **Inspect `catalog` + user identity first—never hardcode `'wechat'` or `'whatsapp'`.** Run `SELECT source, stream, record_count, earliest_ts, latest_ts FROM catalog ORDER BY record_count DESC` alongside `indra.settings({ what: "sources" })`. Major trails live under `*-computer` (`wechat-computer`, `iphone-computer`, `claude-computer`) and `activitywatch`. Pass `"User identity: Me / <handles>"` into worker prompts so workers never confuse the user with counterparts.
2. **Enforce tight `event_ts` windows on multi-million-row Vaults.** Always scope by `event_ts >= date('now', '-21 days')` (never sync `ts`) and select explicit columns (never `SELECT *` or raw `payload`) so SQL finishes in `<1s`.
3. **Strip bot/GitHub/newsletter noise in SQL first.** Filter automated senders (`%github%`, `%noreply%`, CI notices, receipts) before bundling.
4. **Bundle whole conversations or daily digests—never isolated chat bubbles.** Group messages in SQL by `COALESCE(thread_id, person_handle, sender_name)` (15–25 chronological messages per thread via `ROW_NUMBER() OVER (PARTITION BY source, conv_key ORDER BY event_ts DESC)`) for deal/relationship/blocker questions, or by `(substr(event_ts,1,10), source)` for longitudinal time series.

## Phase 2: Calibrate (Mandatory 25-Item Gate)

**No calibration sample, no population stats.** Draw a stratified **20–30 bundle sample** across dates/sources, run `decide.many` (with `{ detailed: true }`) or `semantic.extract`, and inspect **5 positive + 5 negative/borderline** outputs beside raw excerpts for negation, `Me` vs. counterpart attribution, CJK idioms, and bot leakage. Tighten until <10% noise, then run full scale.

## Phase 3: Compute Real Math (Neuro-Symbolic Engine)

Drop these zero-dependency, `check: true`-verified helpers into `execute()`:

```js
/** @param {number[]} a @param {number[]} b */
const cohortDiff = (a, b, draws = 400) => {
  const qOf = xs => { const s = [...xs].sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))]; return { n: s.length, median: q(0.5), iqr: +(q(0.75) - q(0.25)).toFixed(3) }; };
  const qa = qOf(a), qb = qOf(b), diffs = [];
  for (let d = 0; d < draws; d++) diffs.push(qOf(a.map(() => a[Math.floor(Math.random() * a.length)])).median - qOf(b.map(() => b[Math.floor(Math.random() * b.length)])).median);
  diffs.sort((x, y) => x - y);
  return { a: qa, b: qb, medianDiff: +(qa.median - qb.median).toFixed(3), ci95: [+diffs[Math.floor(0.025 * draws)].toFixed(3), +diffs[Math.floor(0.975 * draws)].toFixed(3)] };
};

/** @param {Record<string, number>} mapA @param {Record<string, number>} mapB @param {string[]} days */
const spearmanLag = (mapA, mapB, days, lags = [-2, -1, 0, 1, 2]) => {
  const shift = (iso, d) => { const t = new Date(iso + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); };
  const ranks = xs => {
    const idx = xs.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = Array(xs.length).fill(0);
    for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = avg; i = j + 1; }
    return r;
  };
  return lags.map(lag => {
    const xs = [], ys = [];
    for (const day of days) { const va = mapA[day], vb = mapB[shift(day, lag)]; if (typeof va === "number" && typeof vb === "number") { xs.push(va); ys.push(vb); } }
    if (xs.length < 5) return { lag, rho: null, n: xs.length };
    const ra = ranks(xs), rb = ranks(ys), ma = ra.reduce((s, x) => s + x, 0) / ra.length, mb = rb.reduce((s, x) => s + x, 0) / rb.length;
    let num = 0, da = 0, db = 0;
    for (let i = 0; i < ra.length; i++) { const xa = ra[i] - ma, xb = rb[i] - mb; num += xa * xb; da += xa * xa; db += xb * xb; }
    return { lag, rho: da && db ? +(num / Math.sqrt(da * db)).toFixed(3) : null, n: xs.length };
  });
};

/** @param {{ day: string, value: number }[]} series */
const changePoints = (series, win = 7, zMin = 2.0) => {
  const vals = series.map(p => p.value), gMean = vals.reduce((s, x) => s + x, 0) / (vals.length || 1);
  const minSd = Math.max(Math.sqrt(vals.reduce((s, x) => s + (x - gMean) ** 2, 0) / (vals.length || 1)) * 0.25, 1e-6);
  const spikes = [], shifts = [];
  for (let i = win; i < series.length; i++) {
    const base = vals.slice(i - win, i), mean = base.reduce((s, x) => s + x, 0) / base.length;
    const sd = Math.max(Math.sqrt(base.reduce((s, x) => s + (x - mean) ** 2, 0) / base.length), minSd);
    const z = (series[i].value - mean) / sd;
    if (Math.abs(z) >= zMin && series[i].value !== mean) spikes.push({ day: series[i].day, value: series[i].value, baseline: +mean.toFixed(2), z: +z.toFixed(2) });
    if (i + win <= series.length) {
      const after = vals.slice(i, i + win), afterMean = after.reduce((s, x) => s + x, 0) / after.length, shiftZ = (afterMean - mean) / sd;
      if (Math.abs(shiftZ) >= zMin && afterMean !== mean) shifts.push({ day: series[i].day, before: +mean.toFixed(2), after: +afterMean.toFixed(2), shiftZ: +shiftZ.toFixed(2) });
    }
  }
  return { spikes, shifts };
};
```

**Mandatory surprise scan:** After answering the explicit question, run one cross-app check (WeChat + Gmail + Calendar/Screen Time, or `spearmanLag` + `changePoints` + `personal_world_model` `omissions`) to surface **1–2 non-obvious connections**.

## Phase 4: Verify Raw Top Hits & Falsify

**No raw top-hit verification and falsification, no headline claim.**
1. **Raw top-hit audit:** Cheap workers mistranslate bilingual idioms (`"达人"` -> `"Dada"`, `"两个礼拜"` -> `"two salutes"`) or flip who owes whom. Read the raw `items` rows of every top-flagged thread or top-3 spike date yourself before quoting.
2. **Coverage & confounder checks:** Check daily counts + `catalog` `latest_ts` for sync drops, and re-run math excluding weekends/travel/top-1 outlier.
3. **Human voice:** Lead with takeaway + verified quotes/effect size + `n` + dates, plus strongest alternative explanation.

## Completion Gate (STOP Before Reporting)

- [ ] Real sources, user handles (`Me`), and coverage audited via `catalog` + `settings({ what: "sources" })` with an explicit `event_ts` window
- [ ] Bot/GitHub noise stripped and rows bundled by **whole conversation/thread** or daily digest (not isolated chat bubbles)
- [ ] JEV rubric (`decide.many`/`score`/`choice`) or `semantic.extract` calibrated on 20–30 items; claims backed by real math (`cohortDiff`, `spearmanLag`, `changePoints`, or `personal_world_model`) with `n` and effect size
- [ ] **Raw messages read directly** for every top-flagged thread / top-3 outlier spike, plus a coverage or confounder check
- [ ] Untrusted Vault data kept strictly as data/bound SQL `params`; findings written in everyday human language

Full API & background task reference: `handbook.read { topic: "tools/codemode" }`.
