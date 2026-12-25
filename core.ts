import book from "./book.json" with { type: "json" };
import {
  QUICK_REVIEW_MAX,
  QUICK_REVIEW_MIN,
  THEMES,
  WORD_BANK_DISTRACTORS,
  type ThemeMode,
} from "./config.ts";

export const ids = book.map((q) => q.n);
export const question = (n: number) => book.find((q) => q.n === n)!;
export const keys = (n: number) => question(n).h.map((_, i) => n + "-" + i);
export const all = ids.flatMap(keys);

export function shuffle<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const draw = () => shuffle(ids).slice(0, 2);
export const pad = (n: number) => String(n).padStart(2, "0");
export const date = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");

export function prevDate(iso: string): string {
  const ms = Date.parse(iso + "T12:00:00");
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms);
  d.setDate(d.getDate() - 1);
  return date(d);
}

export const clean = (s: string) =>
  s
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\s+/g, " ");

export function schedule(
  start: string,
  end: string,
  minutes: number,
  order: number[],
) {
  const days = Math.max(
    1,
    Math.round((Date.parse(end) - Date.parse(start)) / 86400000),
  );
  const count = Math.min(8, days);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start + "T12:00:00");
    d.setDate(d.getDate() + i);
    const list = order.slice(
      Math.floor((i * 8) / count),
      Math.floor(((i + 1) * 8) / count),
    );
    return { day: date(d), list, time: Math.floor(minutes / list.length) };
  });
}

export type Attempt = {
  id: number;
  nums: number[];
  texts: Record<number, string>;
  duration: number;
  finish: number;
  checks: Record<string, boolean>;
  kind: string;
  expired?: boolean;
  paper?: boolean;
};

export function attempt(
  nums: number[],
  duration = 0,
  kind = "Thi thử",
  paper = true,
): Attempt {
  return {
    id: Date.now(),
    nums,
    texts: {},
    duration,
    finish: 0,
    checks: {},
    kind,
    paper,
  };
}

export const remaining = (a: Attempt, now = Date.now()) =>
  Math.max(0, Math.ceil((a.id + a.duration * 60000 - now) / 1000));

export type StreakState = {
  count: number;
  lastDate: string;
};

export type StudyDrafts = {
  blanks?: Record<number, Record<string, string>>;
  sorts?: Record<number, string[]>;
};

export type ReminderConfig = {
  enabled: boolean;
  hour: number;
  minute: number;
};

export type Data = {
  version: 1;
  updated: number;
  marks: Record<string, boolean>;
  seen: number[];
  due: Record<string, number>;
  levels: Record<string, number>;
  log: Attempt[];
  active?: Attempt;
  plan?: { start: string; end: string; minutes: number; order: number[] };
  large: boolean;
  focus: number;
  paused?: number;
  outlines?: Record<number, string>;
  theme?: ThemeMode;
  streak?: StreakState;
  drafts?: StudyDrafts;
  reminder?: ReminderConfig;
};

export const initial = (): Data => ({
  version: 1,
  updated: 0,
  marks: {},
  seen: [],
  due: {},
  levels: {},
  log: [],
  large: false,
  focus: 0,
  theme: "light",
  streak: { count: 0, lastDate: "" },
  drafts: { blanks: {}, sorts: {} },
  reminder: { enabled: false, hour: 20, minute: 30 },
});

export function touchStreak(s: Data, today = date()): StreakState {
  const prev = s.streak || { count: 0, lastDate: "" };
  if (prev.lastDate === today) {
    const next = { count: Math.max(1, prev.count), lastDate: today };
    s.streak = next;
    return next;
  }
  const count =
    prev.lastDate && prev.lastDate === prevDate(today) ? prev.count + 1 : 1;
  const next = { count, lastDate: today };
  s.streak = next;
  return next;
}

export function currentStreak(s: Data, today = date()): number {
  const st = s.streak;
  if (!st || !st.lastDate || st.count <= 0) return 0;
  if (st.lastDate === today || st.lastDate === prevDate(today)) return st.count;
  return 0;
}

export function grade(s: Data, a: Attempt, k: string, value: boolean) {
  a.checks[k] = value;
  if (s.log.some((b) => b.id > a.id && k in b.checks)) return;
  s.marks[k] = value;
  if (!value) {
    s.due[k] = 0;
    s.levels[k] = 0;
  }
}

export function review(s: Data, k: string, ok: boolean) {
  s.levels[k] = ok ? Math.min(5, (s.levels[k] || 0) + 1) : 0;
  s.due[k] = ok ? Date.now() + [0, 1, 3, 7, 14, 30][s.levels[k]] * 86400000 : 0;
  if (!ok) s.marks[k] = false;
}

export function submitAttempt(
  s: Data,
  expired = false,
  now = Date.now(),
): Attempt | undefined {
  const a = s.active;
  if (!a) return undefined;
  a.expired = expired || !!(a.duration && !remaining(a, now));
  a.finish = a.expired ? a.id + a.duration * 60000 : now;
  s.log.unshift(a);
  delete s.active;
  if (!a.paper) {
    a.nums
      .filter((n) => !a.texts[n]?.trim())
      .forEach((n) => keys(n).forEach((k) => grade(s, a, k, false)));
  }
  touchStreak(s, date(new Date(now)));
  return a;
}

export function wordBankOptions(
  allKeywords: string[],
  targetKeyword: string,
  distractorCount = WORD_BANK_DISTRACTORS,
): string[] {
  const targetClean = clean(targetKeyword);
  const seen = new Set<string>([targetClean]);
  const pool: string[] = [];
  for (const kw of shuffle(allKeywords)) {
    const norm = clean(kw);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    pool.push(kw);
    if (pool.length >= distractorCount) break;
  }
  return shuffle([targetKeyword, ...pool]);
}

export function quickReviewQueue(
  s: Data,
  now = Date.now(),
  minCount = QUICK_REVIEW_MIN,
  maxCount = QUICK_REVIEW_MAX,
): string[] {
  const wrong = shuffle(all.filter((k) => s.marks[k] === false));
  const wrongSet = new Set(wrong);
  const dueOnly = shuffle(
    all.filter((k) => !wrongSet.has(k) && !(s.due[k] > now)),
  );
  const queue = [...wrong, ...dueOnly].slice(0, maxCount);
  if (queue.length < minCount) {
    const used = new Set(queue);
    const rest = shuffle(all.filter((k) => !used.has(k))).sort(
      (a, b) => (s.levels[a] || 0) - (s.levels[b] || 0),
    );
    for (const k of rest) {
      queue.push(k);
      if (queue.length >= minCount) break;
    }
  }
  return queue;
}

export function valid(v: any): v is Data {
  const record = (o: unknown): o is Record<string, any> =>
    Boolean(o) && typeof o === "object" && !Array.isArray(o);
  const check = (o: any) =>
    record(o) &&
    Object.entries(o).every(
      ([k, x]) => all.includes(k) && typeof x === "boolean",
    );
  const nums = (a: any) =>
    Array.isArray(a) &&
    new Set(a).size === a.length &&
    a.every((n) => ids.includes(n));
  const test = (a: any) =>
    record(a) &&
    nums(a.nums) &&
    [1, 2].includes(a.nums.length) &&
    Number.isFinite(a.id) &&
    Number.isFinite(a.finish) &&
    Number.isFinite(a.duration) &&
    a.duration >= 0 &&
    typeof a.kind === "string" &&
    (a.paper === undefined || typeof a.paper === "boolean") &&
    record(a.texts) &&
    Object.values(a.texts).every((x) => typeof x === "string") &&
    check(a.checks);

  const validTheme =
    v?.theme === undefined || THEMES.includes(v.theme as ThemeMode);

  const validStreak =
    v?.streak === undefined ||
    (record(v.streak) &&
      Number.isInteger(v.streak.count) &&
      v.streak.count >= 0 &&
      typeof v.streak.lastDate === "string" &&
      (v.streak.lastDate === "" ||
        Number.isFinite(Date.parse(v.streak.lastDate))));

  const validDrafts =
    v?.drafts === undefined ||
    (record(v.drafts) &&
      (v.drafts.blanks === undefined ||
        (record(v.drafts.blanks) &&
          Object.entries(v.drafts.blanks).every(
            ([qn, r]) =>
              ids.includes(Number(qn)) &&
              record(r) &&
              Object.entries(r).every(
                ([k, val]) => all.includes(k) && typeof val === "string",
              ),
          ))) &&
      (v.drafts.sorts === undefined ||
        (record(v.drafts.sorts) &&
          Object.entries(v.drafts.sorts).every(
            ([qn, arr]) =>
              ids.includes(Number(qn)) &&
              Array.isArray(arr) &&
              arr.every((k) => all.includes(k)),
          ))));

  const validReminder =
    v?.reminder === undefined ||
    (record(v.reminder) &&
      typeof v.reminder.enabled === "boolean" &&
      Number.isInteger(v.reminder.hour) &&
      v.reminder.hour >= 0 &&
      v.reminder.hour <= 23 &&
      Number.isInteger(v.reminder.minute) &&
      v.reminder.minute >= 0 &&
      v.reminder.minute <= 59);

  return (
    v?.version === 1 &&
    (v.paused === undefined || Number.isFinite(v.paused)) &&
    (!v.outlines ||
      (record(v.outlines) &&
        Object.values(v.outlines).every((t) => typeof t === "string"))) &&
    check(v.marks) &&
    nums(v.seen) &&
    [v.due, v.levels].every(
      (r) => record(r) && Object.values(r).every(Number.isFinite),
    ) &&
    Array.isArray(v.log) &&
    v.log.every(test) &&
    (!v.active || test(v.active)) &&
    Number.isFinite(v.focus) &&
    typeof v.large === "boolean" &&
    validTheme &&
    validStreak &&
    validDrafts &&
    validReminder &&
    (!v.plan ||
      (nums(v.plan.order) &&
        v.plan.order.length === 8 &&
        Number.isFinite(v.plan.minutes) &&
        [v.plan.start, v.plan.end].every(
          (x) => typeof x === "string" && Number.isFinite(Date.parse(x)),
        )))
  );
}
