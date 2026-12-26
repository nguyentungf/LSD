import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  ids,
  all,
  keys,
  question,
  draw,
  initial,
  valid,
  review,
  grade,
  attempt,
  remaining,
  schedule,
  submitAttempt,
  touchStreak,
  currentStreak,
  wordBankOptions,
  quickReviewQueue,
  clean,
} from "./core.ts";
import { encodeProgress, decodeProgress } from "./codec.ts";
import { CHEAT_ITEMS } from "./cheatsheet.ts";

test("Đúng 8 câu, 44 thẻ và các từ khuyết không trùng lặp", () => {
  assert.deepEqual(ids, [2, 3, 5, 6, 8, 11, 14, 15]);
  const cards = readFileSync("cards.txt", "utf8")
    .trim()
    .split("\n")
    .map((x) => x.split("|"));
  assert.equal(cards.length, 44);
  assert.equal(all.length, cards.length);
  const cleanedKeywords = new Set();
  for (const [q, a, k] of cards) {
    assert.ok(q && k && a.includes(k), q);
    const norm = clean(k);
    assert.ok(!cleanedKeywords.has(norm), `Từ khóa trùng: ${k}`);
    cleanedKeywords.add(norm);
  }
  for (const n of ids) assert.ok(question(n).p.length >= 5);
});

test("Hai câu khác nhau, đủ 28 cặp", () => {
  const pairs = new Set();
  for (let i = 0; i < 5000; i++) {
    const a = draw();
    assert.equal(new Set(a).size, 2);
    assert.ok(a.every((x) => ids.includes(x)));
    pairs.add(a.sort().join());
  }
  assert.equal(pairs.size, 28);
});

test("Hạn nộp bài không đổi sau khôi phục", () => {
  const a = attempt([2, 14], 60);
  assert.equal(remaining(a, a.id), 3600);
  assert.equal(remaining(JSON.parse(JSON.stringify(a)), a.id + 3599999), 1);
  assert.equal(remaining(a, a.id + 3600001), 0);
});

test("Sổ sai và ưu tiên lượt chấm mới hơn", () => {
  const s = initial(),
    a = attempt([2]),
    b = attempt([2]);
  b.id = a.id + 1;
  s.log = [b, a];
  grade(s, b, "2-0", true);
  grade(s, a, "2-0", false);
  assert.equal(s.marks["2-0"], true);
  grade(s, b, "2-0", false);
  assert.equal(s.marks["2-0"], false);
  review(s, "2-0", true);
  assert.ok(s.due["2-0"] > Date.now());
  assert.equal(s.marks["2-0"], false);
});

test("Lịch cùng ngày, 2 ngày, 7 ngày và dài hạn", () => {
  for (const n of [1, 3, 8, 10, 30]) {
    const a = schedule(
      "2026-12-01",
      "2026-12-" + String(n).padStart(2, "0"),
      90,
      ids,
    );
    assert.deepEqual(
      a.flatMap((x) => x.list),
      ids,
    );
    assert.ok(a.every((x) => x.time * x.list.length <= 90));
    assert.equal(a.length, Math.max(1, Math.min(n - 1, 8)));
  }
});

test("Bản sao có bài đang làm và dữ liệu hỏng", () => {
  const s = initial();
  s.active = attempt([2, 6], 30);
  s.active.texts[2] = "Luyện viết";
  assert.ok(valid(JSON.parse(JSON.stringify(s))));
  assert.ok(!valid({ ...s, marks: { "99-0": false } }));
  assert.ok(!valid({ ...s, active: { ...s.active, nums: [2, 2] } }));
  assert.ok(!valid(null));
});

test("Bài tổng hợp có đủ phần mở, triển khai từng ý và kết luận", () => {
  for (const n of ids) {
    const q = question(n);
    assert.ok(q.intro.length > 50 && q.ending.length > 50);
    assert.equal(q.body.length, q.h.length);
    assert.ok(
      q.body.every((a) => a.length > 0 && a.every((p) => p.trim().length > 10)),
    );
  }
});

test("Giữ khóa tiến độ của 44 ý và tương thích bản sao v1.2", () => {
  const old = [5, 5, 5, 5, 5, 6, 7, 6].flatMap((count, i) =>
    Array.from({ length: count }, (_, j) => ids[i] + "-" + j),
  );
  assert.deepEqual(all, old);
  const state = initial();
  state.marks = Object.fromEntries(old.map((k) => [k, true]));
  assert.ok(valid(state));

  // Simulate legacy v1.2 JSON backup without mobile-only fields
  const v12Backup = {
    version: 1,
    updated: 1700000000000,
    marks: { "2-0": true, "14-2": false },
    seen: [2, 14],
    due: { "2-0": 1700086400000 },
    levels: { "2-0": 1 },
    log: [],
    large: true,
    focus: 0,
  };
  assert.ok(valid(v12Backup));
});

test("Toàn bộ 8 câu đồng bộ theo tài liệu LSĐ_2026.1.pdf", () => {
  const expectedSrc = [
    [2, "Câu 1 · tr. 1–3"],
    [3, "Câu 2 · tr. 3–5"],
    [5, "Câu 3 · tr. 5–8"],
    [6, "Câu 4 · tr. 8–10"],
    [8, "Câu 5 · tr. 10–12"],
    [11, "Câu 6 · tr. 12–14"],
    [14, "Câu 8 · tr. 14–15"],
    [15, "Câu 9 · tr. 15–16"],
  ];
  for (const [n, src] of expectedSrc) {
    assert.equal(question(n).src, src);
  }

  const expected = [
    [
      2,
      [
        "1858",
        "vui mừng đến phát khóc",
        "1922–1925",
        "Cộng sản đoàn",
        "báo Thanh niên",
        "06/01–07/02/1930",
        "kết hợp biện chứng",
      ],
    ],
    [
      3,
      [
        "Cương lĩnh Hồ Chí Minh",
        "trí thức học trò",
        "tư sản dân tộc",
        "tổ chức Đại Việt",
        "quần chúng vô sản Pháp",
        "gần 100 năm",
      ],
    ],
    [
      5,
      [
        "ngàn cân treo sợi tóc",
        "mềm dẻo về sách lược",
        "Quỹ độc lập",
        "tự bảo vệ nó",
      ],
    ],
    [
      6,
      [
        "cuối tháng 10/1946",
        "18/12/1946",
        "20/12/1946",
        "22/12/1946",
        "Pháo Đài Láng",
        "đầu năm 1947",
      ],
    ],
    [
      8,
      [
        "quyết định nhất",
        "quyết định trực tiếp",
        "một quân đội thống nhất tiến hành",
        "Hiệp nghị Giơ-ne-vơ",
        "tiền lệ trong lịch sử",
      ],
    ],
    [11, ["774,7%", "lấy dân làm gốc", "hàng xuất khẩu", "kinh tế đối ngoại"]],
    [
      14,
      [
        "25/01",
        "Cương lĩnh 1991",
        "cải cách hành chính",
        "đường bộ cao tốc",
        "hạ tầng năng lượng",
        "hạ tầng số",
        "Đồng bằng sông Cửu Long",
      ],
    ],
    [
      15,
      [
        "Cách mạng Tháng Tám",
        "Điện Biên Phủ",
        "biên giới phía Bắc",
        "kinh tế thị trường có sự quản lý của Nhà nước",
        "uy tín quốc tế",
        "Kỷ nguyên vươn mình",
        "năm 2026",
        "Nghị quyết số 19",
        "28/7/2026",
      ],
    ],
  ];

  for (const [n, terms] of expected) {
    const q = question(n);
    const pText = q.p.join(" ");
    const bodyText = q.body.flat().join(" ");
    for (const t of terms) {
      assert.ok(
        pText.includes(t) && bodyText.includes(t),
        `Câu ${n} thiếu "${t}"`,
      );
    }
  }

  const allJson = JSON.stringify(ids.map((n) => question(n)));
  for (const removed of [
    "yêu sách 8 điểm",
    "quốc trái",
    "12/12/1946",
    "Đại hội VIII",
    "nghĩa vụ quốc tế",
    "viễn thông",
  ]) {
    assert.ok(!allJson.includes(removed), `Còn chi tiết tài liệu cũ: ${removed}`);
  }
});

test("Paper Mode không tự đánh trượt khi để trống ô gõ và cập nhật Streak", () => {
  const sPaper = initial();
  sPaper.active = attempt([2, 14], 60, "Thi thử", true);
  const resPaper = submitAttempt(sPaper, false, sPaper.active.id + 5000);
  assert.ok(resPaper);
  assert.equal(Object.keys(resPaper.checks).length, 0);
  assert.equal(Object.keys(sPaper.marks).length, 0);
  assert.equal(sPaper.streak?.count, 1);

  const sTyping = initial();
  sTyping.active = attempt([2, 14], 60, "Thi thử", false);
  const resTyping = submitAttempt(sTyping, false, sTyping.active.id + 5000);
  assert.ok(resTyping);
  assert.equal(Object.keys(resTyping.checks).length, keys(2).length + keys(14).length);
  assert.equal(sTyping.marks["2-0"], false);
});

test("Word Bank sinh đủ 5 phương án không trùng lặp và chứa đáp án đúng", () => {
  const cards = readFileSync("cards.txt", "utf8")
    .trim()
    .split("\n")
    .map((x) => x.split("|")[2]);
  for (const target of cards) {
    const opts = wordBankOptions(cards, target, 4);
    assert.equal(opts.length, 5);
    assert.ok(opts.includes(target));
    assert.equal(new Set(opts.map(clean)).size, 5);
  }
});

test("Chuỗi ngày học (Streak) cộng liên tiếp và reset khi ngắt quãng", () => {
  const s = initial();
  touchStreak(s, "2026-12-20");
  assert.equal(s.streak?.count, 1);
  touchStreak(s, "2026-12-20");
  assert.equal(s.streak?.count, 1);
  touchStreak(s, "2026-12-21");
  assert.equal(s.streak?.count, 2);
  assert.equal(currentStreak(s, "2026-12-22"), 2);
  assert.equal(currentStreak(s, "2026-12-23"), 0);
  touchStreak(s, "2026-12-23");
  assert.equal(s.streak?.count, 1);
});

test("Mã tiến độ HH1 mã hóa/giải mã chính xác và từ chối mã hỏng", () => {
  const s = initial();
  const now = Date.parse("2026-12-25T10:00:00Z");
  s.large = true;
  s.theme = "dark";
  s.seen = [2, 8, 14];
  s.marks["2-0"] = true;
  s.marks["8-2"] = false;
  s.marks["15-4"] = true;
  s.levels["2-0"] = 3;
  s.due["2-0"] = now + 7 * 86400000;
  s.streak = { count: 12, lastDate: "2026-12-25" };

  const code = encodeProgress(s, now);
  assert.ok(code.startsWith("HH1-"));
  assert.ok(code.length < 130);

  const restored = decodeProgress(code, undefined, now);
  assert.equal(restored.large, true);
  assert.equal(restored.theme, "dark");
  assert.deepEqual(restored.seen, [2, 8, 14]);
  assert.equal(restored.marks["2-0"], true);
  assert.equal(restored.marks["8-2"], false);
  assert.equal(restored.marks["15-4"], true);
  assert.equal(restored.levels["2-0"], 3);
  assert.equal(restored.streak?.count, 12);
  assert.equal(restored.streak?.lastDate, "2026-12-25");

  const tampered = code.slice(0, -1) + (code.endsWith("A") ? "B" : "A");
  assert.throws(() => decodeProgress(tampered), /checksum|sai lệch|thiếu/i);
  assert.throws(() => decodeProgress("INVALID"), /HH1-/);
});

test("Ôn nhanh hôm nay ưu tiên Sổ sai và giới hạn 5-10 thẻ", () => {
  const s = initial();
  s.marks["8-2"] = false;
  s.marks["14-1"] = false;
  all.forEach((k, idx) => {
    if (idx < 30 && k !== "8-2" && k !== "14-1") {
      s.due[k] = Date.now() + 86400000;
      s.levels[k] = 2;
    }
  });
  const q1 = quickReviewQueue(s, Date.now(), 5, 10);
  assert.ok(q1.length >= 5 && q1.length <= 10);
  assert.ok(q1.includes("8-2") && q1.includes("14-1"));
});

test("Bảng Chống nhầm trước giờ thi chứa đủ các mốc & cặp khái niệm trọng tâm theo LSĐ_2026.1.pdf", () => {
  const dump = JSON.stringify(CHEAT_ITEMS);
  for (const token of [
    "18/12/1946",
    "19/12/1946",
    "20/12/1946",
    "22/12/1946",
    "QUYẾT ĐỊNH NHẤT",
    "QUYẾT ĐỊNH TRỰC TIẾP",
    "774,7%",
    "2025",
    "2030",
    "2045",
    "28/7/2026",
  ]) {
    assert.ok(dump.includes(token), `Thiếu "${token}" trong cheatsheet`);
  }
});

test("Validation kiểm tra đúng drafts và reminder", () => {
  const s = initial();
  s.drafts = {
    blanks: { 2: { "2-0": "vui mừng đến phát khóc" } },
    sorts: { 6: ["6-0", "6-1"] },
  };
  s.reminder = { enabled: true, hour: 21, minute: 15 };
  assert.ok(valid(s));
  assert.ok(!valid({ ...s, theme: "neon" }));
  assert.ok(!valid({ ...s, reminder: { enabled: true, hour: 25, minute: 0 } }));
});
