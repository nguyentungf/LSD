import { THEMES, type ThemeMode } from "./config.ts";
import { all, date, ids, initial, pad, valid, type Data } from "./core.ts";

const PREFIX = "HH1-";
const EPOCH_MS = Date.parse("2025-01-01T12:00:00Z");
const DAY_MS = 86400000;

class BitWriter {
  private bytes: number[] = [];
  private acc = 0;
  private bits = 0;

  write(val: number, width: number) {
    for (let i = width - 1; i >= 0; i--) {
      this.acc = (this.acc << 1) | ((val >>> i) & 1);
      this.bits++;
      if (this.bits === 8) {
        this.bytes.push(this.acc & 0xff);
        this.acc = 0;
        this.bits = 0;
      }
    }
  }

  finish(): Uint8Array {
    if (this.bits > 0) {
      this.bytes.push((this.acc << (8 - this.bits)) & 0xff);
    }
    return new Uint8Array(this.bytes);
  }
}

class BitReader {
  private pos = 0;
  private bytes: Uint8Array;
  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  read(width: number): number {
    let out = 0;
    for (let i = 0; i < width; i++) {
      const byteIdx = this.pos >> 3;
      const bitIdx = 7 - (this.pos & 7);
      if (byteIdx >= this.bytes.length) {
        throw new Error("Mã tiến độ bị thiếu dữ liệu.");
      }
      out = (out << 1) | ((this.bytes[byteIdx] >> bitIdx) & 1);
      this.pos++;
    }
    return out;
  }
}

function crc16(bytes: Uint8Array): number {
  let crc = 0xffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): Uint8Array {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function isoToDays(iso: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso + "T12:00:00Z");
  if (!Number.isFinite(ms)) return 0;
  return Math.max(0, Math.min(4095, Math.round((ms - EPOCH_MS) / DAY_MS) + 1));
}

function daysToIso(days: number): string {
  if (!days) return "";
  const d = new Date(EPOCH_MS + (days - 1) * DAY_MS);
  return [d.getUTCFullYear(), pad(d.getUTCMonth() + 1), pad(d.getUTCDate())].join("-");
}

export function encodeProgress(d: Data, now = Date.now()): string {
  const w = new BitWriter();
  w.write(1, 4); // format version 1
  w.write(d.large ? 1 : 0, 1);
  const themeIdx = Math.max(0, THEMES.indexOf((d.theme || "light") as ThemeMode));
  w.write(themeIdx, 2);

  const streakCount = Math.max(0, Math.min(511, d.streak?.count || 0));
  const streakDay = isoToDays(d.streak?.lastDate || "");
  w.write(streakCount, 9);
  w.write(streakDay, 12);

  const seenSet = new Set(d.seen);
  for (const n of ids) w.write(seenSet.has(n) ? 1 : 0, 1);

  for (const k of all) {
    const m = d.marks[k];
    w.write(m === true ? 2 : m === false ? 1 : 0, 2);
    const lvl = Math.max(0, Math.min(5, Math.round(d.levels[k] || 0)));
    w.write(lvl, 3);
    const dueMs = d.due[k] || 0;
    const dueDays =
      dueMs > now ? Math.max(1, Math.min(31, Math.ceil((dueMs - now) / DAY_MS))) : 0;
    w.write(dueDays, 5);
  }

  const payload = w.finish();
  const sum = crc16(payload);
  const full = new Uint8Array(payload.length + 2);
  full.set(payload, 0);
  full[payload.length] = (sum >> 8) & 0xff;
  full[payload.length + 1] = sum & 0xff;
  return PREFIX + toBase64Url(full);
}

export function decodeProgress(raw: string, base?: Data, now = Date.now()): Data {
  const trimmed = raw.trim().replace(/\s+/g, "");
  if (!trimmed.startsWith(PREFIX)) {
    throw new Error("Mã tiến độ phải bắt đầu bằng HH1-.");
  }
  let rawBytes: Uint8Array;
  try {
    rawBytes = fromBase64Url(trimmed.slice(PREFIX.length));
  } catch {
    throw new Error("Mã tiến độ chứa ký tự không hợp lệ.");
  }
  if (rawBytes.length < 10) {
    throw new Error("Mã tiến độ quá ngắn hoặc bị cắt.");
  }
  const payload = rawBytes.slice(0, rawBytes.length - 2);
  const expectedSum =
    (rawBytes[rawBytes.length - 2] << 8) | rawBytes[rawBytes.length - 1];
  if (crc16(payload) !== expectedSum) {
    throw new Error("Mã tiến độ bị sai lệch ký tự (lỗi checksum).");
  }

  const r = new BitReader(payload);
  const ver = r.read(4);
  if (ver !== 1) throw new Error("Phiên bản mã tiến độ không được hỗ trợ.");

  const out: Data = base ? JSON.parse(JSON.stringify(base)) : initial();
  out.marks = {};
  out.levels = {};
  out.due = {};
  out.seen = [];

  out.large = r.read(1) === 1;
  const themeIdx = r.read(2);
  out.theme = THEMES[themeIdx] || "light";

  const streakCount = r.read(9);
  const streakDay = r.read(12);
  out.streak = {
    count: streakCount,
    lastDate: streakDay ? daysToIso(streakDay) : "",
  };

  for (const n of ids) {
    if (r.read(1) === 1) out.seen.push(n);
  }

  for (const k of all) {
    const m = r.read(2);
    if (m === 2) out.marks[k] = true;
    else if (m === 1) out.marks[k] = false;

    const lvl = r.read(3);
    if (lvl > 0) out.levels[k] = lvl;

    const dueDays = r.read(5);
    if (dueDays > 0) out.due[k] = now + dueDays * DAY_MS;
  }

  out.updated = now || Date.now();
  if (!valid(out)) {
    throw new Error("Dữ liệu giải mã không hợp lệ.");
  }
  return out;
}

export function todayIso(now = Date.now()): string {
  return date(new Date(now));
}
