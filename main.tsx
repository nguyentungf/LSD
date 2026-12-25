import { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  LayoutDashboard,
  Layers,
  NotebookPen,
  ClipboardPenLine,
  Settings,
  Timer,
  Star,
  CalendarDays,
  History,
  Check,
  ChevronRight,
  ChevronLeft,
  ChartNoAxesCombined,
  Play,
  Pause,
  Clock3,
  Search,
  PenLine,
  Download,
  Upload,
  SquareCheckBig,
  X,
  ScrollText,
  Flame,
  Zap,
  ShieldAlert,
  Copy,
  ClipboardPaste,
  Bell,
  Moon,
  Sun,
  BookText,
  Keyboard,
  MousePointerClick,
  RotateCcw,
} from "lucide-react";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/latin-700.css";
import "@fontsource/be-vietnam-pro/vietnamese-700.css";
import "@fontsource/lora/latin-700.css";
import "@fontsource/lora/vietnamese-700.css";
import "./style.css";
import art from "./tower.webp";
import prompts from "./cards.txt?raw";
import {
  BACK_EXIT_WINDOW_MS,
  DEFAULT_EXAM_MINUTES,
  THEMES,
  THEME_LABELS,
  type ThemeMode,
} from "./config.ts";
import {
  ids,
  question,
  keys,
  all,
  shuffle,
  draw,
  pad,
  date,
  clean,
  schedule,
  attempt,
  remaining,
  grade,
  valid,
  review,
  submitAttempt,
  touchStreak,
  currentStreak,
  wordBankOptions,
  quickReviewQueue,
  type Attempt,
  type Data,
} from "./core.ts";
import { decodeProgress, encodeProgress } from "./codec.ts";
import { save, load, flushSave, storage } from "./storage.ts";
import {
  applyTheme,
  exitAndroidApp,
  hapticAlert,
  hapticSuccess,
  hapticTap,
  hapticWarn,
  playBeep,
  registerAppLifecycle,
  setKeepAwake,
  syncDailyReminder,
} from "./native.ts";
import { CheatsheetView } from "./views/CheatsheetView.tsx";
import { LessonAudioCard, MiniAudioBar } from "./views/AudioPanel.tsx";
import { SwipeDeck } from "./views/SwipeDeck.tsx";
import { playQuestionAudio } from "./audio.ts";

const cards = prompts
  .trim()
  .split("\n")
  .map((x) => x.split("|"));
const card = (k: string) => cards[all.indexOf(k)];
const allKeywords = cards.map((c) => c[2]).filter(Boolean);

const nav = [
  ["home", "Tổng quan", LayoutDashboard],
  ["book", "Đề cương", BookOpen],
  ["cards", "Thẻ nhớ", Layers],
  ["exam", "Thi thử", ClipboardPenLine],
  ["wrong", "Sổ sai", NotebookPen],
] as const;

const label = (k: string) => question(parseInt(k)).h[+k.split("-")[1]];
const pct = (a: number, b: number) => Math.round((100 * a) / b);
const clock = (s: number) => pad(Math.floor(s / 60)) + ":" + pad(s % 60);
const vn = (s: string) => s.split("-").reverse().join("/");

let s: Data, refresh: () => void;

const done = (n: number) => keys(n).filter((k) => s.marks[k]).length;
const full = (n: number) => done(n) === keys(n).length;
const missed = () => all.filter((k) => s.marks[k] === false);
const known = () => all.filter((k) => s.marks[k]).length;

const commit = (immediate = true) => {
  save(s, immediate);
  refresh();
};

function go(path: string) {
  location.hash = path;
  window.scrollTo(0, 0);
}

function read(n: number, stage = "study", sub?: string) {
  s.seen = s.seen.filter((v) => v !== n).concat(n);
  touchStreak(s);
  commit();
  const suffix = sub ? "/" + sub : "";
  go("lesson/" + n + "/" + stage + suffix);
}

function start(
  nums: number[],
  duration = 0,
  kind = "Luyện viết",
  paper = true,
) {
  if (s.active) {
    go("write");
    return;
  }
  s.active = attempt(nums, duration, kind, paper);
  commit();
  go("write");
}

function submit(expired = false) {
  const a = submitAttempt(s, expired);
  if (!a) return;
  if (a.expired) {
    playBeep();
    void hapticAlert();
  } else {
    void hapticSuccess();
  }
  commit();
  go("result/" + a.id);
}

function Title({
  text,
  sub,
  back = "home",
}: {
  text: string;
  sub?: string;
  back?: string;
}) {
  return (
    <div className="title">
      <button className="text" onClick={() => go(back)}>
        <ChevronLeft />{" "}
        {back === "home"
          ? "Tổng quan"
          : back === "book"
            ? "Đề cương"
            : "Quay lại"}
      </button>
      <h1>{text}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div className="bar">
      <div style={{ width: value + "%" }} />
    </div>
  );
}

function Chip({ n }: { n: number }) {
  return <span className="chip">{pad(n)}</span>;
}

function Rows({ list = ids }: { list?: number[] }) {
  return (
    <div className="panel rows">
      {list.map((n) => {
        const q = question(n),
          cnt = done(n),
          touched = s.seen.includes(n) || keys(n).some((k) => k in s.marks);
        return (
          <button className="row" key={n} onClick={() => read(n)}>
            <Chip n={n} />
            <div className="grow">
              <strong>{q.t}</strong>
              <small>
                {q.date} <i /> {q.h.length} luận điểm
              </small>
            </div>
            <span
              className={"status " + (full(n) ? "good" : touched ? "mid" : "")}
            >
              {full(n)
                ? "Đã thuộc"
                : touched
                  ? cnt + "/" + q.h.length + " ý"
                  : "Chưa học"}
            </span>
            <ChevronRight />
          </button>
        );
      })}
      {!list.length && <p className="box">Không có câu nào phù hợp.</p>}
    </div>
  );
}

function Stats() {
  const k = known(),
    p = pct(k, all.length);
  const streak = currentStreak(s);
  return (
    <div className="panel box">
      <div className="line">
        <h2>Tiến độ học tập</h2>
        <button
          className="bare"
          title="Xem thống kê"
          onClick={() => go("stats")}
        >
          <ChartNoAxesCombined />
        </button>
      </div>
      <div className="progress">
        <div
          className="ring"
          style={{
            background: `conic-gradient(var(--red) ${p}%, var(--ring-track) 0)`,
          }}
        >
          <b>{p}%</b>
        </div>
        <div className="grow counts">
          {[
            ["Chuỗi ngày học", streak + " ngày"],
            ["Câu đã thuộc", ids.filter(full).length + "/8"],
            ["Ý đã nhớ", k + "/44"],
            ["Ý cần ôn", missed().length],
          ].map(([x, y]) => (
            <div key={x} className="line">
              <span>{x}</span>
              <b>{y}</b>
            </div>
          ))}
        </div>
      </div>
      <button className="wide" onClick={() => go("stats")}>
        Xem thống kê
      </button>
    </div>
  );
}

function Resume() {
  return s.active ? (
    <div className="notice line">
      <b>
        {s.active.kind} đang làm ({s.active.paper ? "Thi trên giấy" : "Tự gõ"})
      </b>
      <button onClick={() => go("write")}>Làm tiếp</button>
    </div>
  ) : null;
}

function Home() {
  const [filter, set] = use("all");
  const next =
    [...s.seen].reverse().find((n) => !full(n)) ||
    (s.plan?.order || ids).find((n) => !full(n)) ||
    2;
  const streak = currentStreak(s);
  const quickList = quickReviewQueue(s);
  const wrongCnt = missed().length;

  return (
    <>
      <div className="hero" style={{ backgroundImage: "url(" + art + ")" }}>
        <div className="heroText">
          <div className="heroBadges">
            <div className="eyebrow">
              <Star size={16} fill="currentColor" /> Ôn tập cuối kỳ
            </div>
            <span className="streakBadge">
              <Flame size={15} /> Chuỗi {streak} ngày
            </span>
          </div>
          <h1>
            Lịch sử Đảng
            <br />
            Cộng sản Việt Nam
          </h1>
          <div className="facts">
            8 câu ôn tập <i /> 2 câu mỗi đề <i /> 44 ý chuẩn hóa
          </div>
          <div className="actions">
            <button className="bright" onClick={() => read(next)}>
              <BookOpen />
              {s.seen.length ? "Tiếp tục học" : "Bắt đầu học"}
            </button>
            <button className="ghost" onClick={() => go("exam")}>
              <ClipboardPenLine />
              Thi thử
            </button>
          </div>
        </div>
      </div>

      <Resume />

      <div className="panel box quickBanner">
        <div className="grow">
          <div className="eyebrow">
            <Zap size={15} /> Ôn nhanh 5 phút
          </div>
          <strong>Ôn nhanh hôm nay · {quickList.length} thẻ ưu tiên</strong>
          <small>
            {wrongCnt
              ? `Gồm ${wrongCnt} ý trong Sổ sai và thẻ sắp đến hạn.`
              : "Chọn thẻ đến hạn và thẻ mức nhớ thấp nhất để giữ Streak."}
          </small>
        </div>
        <button
          className="primary"
          onClick={() => {
            void hapticTap();
            go("cards/quick");
          }}
        >
          <Layers /> Ôn ngay
        </button>
      </div>

      <div className="mobileQuickStrip">
        <button className="chipBtn" onClick={() => go("cheatsheet")}>
          <ShieldAlert /> Chống nhầm
        </button>
        <button
          className="chipBtn"
          onClick={() => void playQuestionAudio(next, "quick")}
        >
          <BookText /> Nghe ôn
        </button>
        <button className="chipBtn" onClick={() => go("plan")}>
          <CalendarDays /> Lộ trình
        </button>
        <button className="chipBtn" onClick={() => go("stats")}>
          <ChartNoAxesCombined /> {pct(known(), 44)}%
        </button>
      </div>

      <div className="columns">
        <section>
          <div className="line heading">
            <h2>Câu hỏi ôn tập</h2>
            <select
              aria-label="Lọc câu hỏi"
              value={filter}
              onChange={(e) => set(e.target.value)}
            >
              <option value="all">Tất cả (8)</option>
              <option value="new">Chưa học</option>
              <option value="study">Đang học</option>
              <option value="done">Đã thuộc</option>
            </select>
          </div>
          <Rows
            list={ids.filter((n) => {
              const used =
                s.seen.includes(n) || keys(n).some((k) => k in s.marks);
              return (
                filter === "all" ||
                (filter === "new"
                  ? !used
                  : filter === "study"
                    ? used && !full(n)
                    : full(n))
              );
            })}
          />
        </section>
        <aside>
          <Stats />
          <div className="panel box">
            <h2>Lối tắt ôn tập</h2>
            {(
              [
                ["cheatsheet", "Chống nhầm trước giờ thi", ShieldAlert],
                ["plan", "Lộ trình học", CalendarDays],
                ["timeline", "Dòng thời gian", History],
                ["survey", "Khảo sát đầu vào", SquareCheckBig],
                ["focus", "Đồng hồ tập trung", Timer],
              ] as const
            ).map(([p, t, I]) => (
              <button className="shortcut" key={p} onClick={() => go(p)}>
                <I />
                <span className="grow">{t}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

function Book() {
  const [v, set] = use("");
  return (
    <>
      <Title
        text="Đề cương"
        sub="Chọn một câu để đọc đáp án, luyện từ khóa hoặc tự chấm."
      />
      <div className="actions space">
        <label className="search grow">
          <Search />
          <input
            placeholder="Tìm câu hỏi, từ khóa, mốc thời gian…"
            value={v}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button onClick={() => go("timeline")}>
          <History />
          Dòng thời gian
        </button>
        <button onClick={() => go("cheatsheet")}>
          <ShieldAlert />
          Chống nhầm
        </button>
      </div>
      <Rows
        list={ids.filter((n) =>
          clean(Object.values(question(n)).join(" ") + " " + n).includes(
            clean(v),
          ),
        )}
      />
    </>
  );
}

const events: [string, string, number][] = [
  ["1911", "Nguyễn Ái Quốc ra đi tìm đường cứu nước", 2],
  ["1917", "Cách mạng tháng Mười Nga thành công", 2],
  ["1919", "Gửi bản yêu sách 8 điểm tới Hội nghị Véc-xây", 2],
  ["1920", "Sáng lập Đảng Cộng sản Pháp, tán thành Quốc tế thứ 3", 2],
  ["1925", "Tác phẩm Bản án chế độ thực dân Pháp", 2],
  ["06/1925", "Thành lập Hội Việt Nam Cách mạng Thanh niên", 2],
  ["1927", "Tác phẩm Đường Kách Mệnh", 2],
  ["Đầu 1930", "Hội nghị hợp nhất thành lập Đảng Cộng sản Việt Nam", 2],
  ["02/1930", "Cương lĩnh chính trị đầu tiên của Đảng", 3],
  ["08/1945", "Tổng khởi nghĩa tháng Tám", 15],
  ["02/09/1945", "Nước Việt Nam Dân chủ Cộng hòa ra đời", 15],
  ["23/09/1945", "Thực dân Pháp nổ súng xâm lược Nam Bộ", 5],
  ["25/11/1945", "Chỉ thị “Kháng chiến – Kiến quốc”", 5],
  ["06/03/1946", "Hiệp định sơ bộ Việt – Pháp", 6],
  ["14/09/1946", "Tạm ước Việt – Pháp", 6],
  ["12/12/1946", "Chỉ thị “Toàn dân kháng chiến”", 6],
  ["19/12/1946", "Toàn quốc kháng chiến bùng nổ tại Pháo đài Láng", 6],
  ["20/12/1946", "Phát thanh Lời kêu gọi “Toàn quốc kháng chiến”", 6],
  ["1954", "Chiến thắng Điện Biên Phủ và Hiệp định Giơ-ne-vơ", 8],
  ["09/1960", "Đại hội III xác định hai chiến lược cách mạng", 8],
  ["1975", "Chiến dịch Hồ Chí Minh, giải phóng hoàn toàn miền Nam", 15],
  ["Sau 1975", "Bảo vệ biên giới Tây Nam và biên giới phía Bắc", 15],
  ["12/1986", "Đại hội VI mở đầu công cuộc đổi mới toàn diện", 11],
  ["1996", "Đại hội VIII mở thời kỳ đẩy mạnh công nghiệp hóa, hiện đại hóa", 15],
  ["2021", "Đại hội XIII tại Hà Nội từ 25/1 đến 1/2/2021", 14],
  ["ĐH XIII", "Đánh giá cơ đồ, tiềm lực, vị thế và uy tín quốc tế của Việt Nam", 15],
  ["2025", "Mục tiêu vượt mức thu nhập trung bình thấp", 14],
  ["2030", "Mục tiêu đạt thu nhập trung bình cao", 14],
  ["2045", "Mục tiêu trở thành nước phát triển có thu nhập cao", 14],
];

function Timeline() {
  return (
    <>
      <Title
        text="Dòng thời gian"
        back="book"
        sub="Chọn một mốc để mở câu hỏi liên quan. Ba mốc cuối là mục tiêu Đại hội XIII đề ra."
      />
      <div className="panel rows">
        {events.map(([d, t, n]) => (
          <button className="row event" key={d} onClick={() => read(n)}>
            <b>{d}</b>
            <span className="grow">{t}</span>
            <small className="timelineQ">Câu {n}</small>
          </button>
        ))}
      </div>
    </>
  );
}

function Explanation({ point }: { point: string }) {
  const [n, i] = point.split("-").map(Number);
  return (
    <details className="expand">
      <summary>Xem cách triển khai ý</summary>
      {question(n).body[i].map((t, j) => (
        <p key={j}>{t}</p>
      ))}
    </details>
  );
}

function Reference({
  n,
  subTab,
}: {
  n: number;
  subTab: "full" | "quick" | "map" | "pdf";
}) {
  const q = question(n);
  if (subTab === "map") {
    return (
      <div className="map">
        <h3>{q.t}</h3>
        {keys(n).map((k) => (
          <details key={k}>
            <summary>{label(k)}</summary>
            <p>{card(k)[1]}</p>
            <Explanation point={k} />
          </details>
        ))}
      </div>
    );
  }
  return (
    <article className="reader">
      <div className="sourceInfo">
        {n === 14 || n === 15 ? (
          <>
            {subTab === "pdf" ? "Trích nội dung từ" : "Theo"} Lịch_sử_đảng.pdf
            · {q.src} · CLB Hỗ trợ Học tập Bách khoa
          </>
        ) : (
          <>
            {subTab === "pdf" ? "Trích nội dung từ" : "Theo"} Hust Bro · Lịch sử
            Đảng kỳ 2025.2 · {q.src}
          </>
        )}
      </div>
      {subTab === "full" ? (
        <>
          <p>{q.intro}</p>
          {q.body.map((paragraphs, i) => (
            <section key={i}>
              <h3>
                {n === 15 && i === 5 ? "" : i + 1 + ". "}
                {q.h[i]}
              </h3>
              {paragraphs.map((t, j) => (
                <p key={j}>{t}</p>
              ))}
            </section>
          ))}
          {n !== 15 && <h3>Kết luận</h3>}
          <p>{q.ending}</p>
        </>
      ) : subTab === "quick" ? (
        <ol className={n === 15 ? "quick five" : "quick"}>
          {keys(n).map((k, i) => (
            <li key={k}>
              <strong>{q.h[i]}</strong>
              <p>{card(k)[1]}</p>
              <Explanation point={k} />
            </li>
          ))}
        </ol>
      ) : (
        q.p.map((t, i) =>
          t.startsWith("#") ? (
            <h3 key={i}>{t.slice(1)}</h3>
          ) : (
            <p key={i} className={t[0] === "–" ? "indent" : ""}>
              {t}
            </p>
          ),
        )
      )}
      {[2, 3, 6].includes(n) && (
        <div className="notice">
          {(n === 2 || n === 3) && (
            <>
              Hội nghị đầu năm 1930 hợp nhất hai tổ chức. Đông Dương Cộng sản
              Liên đoàn gia nhập sau. Cần nhớ cả Chánh cương vắn tắt và Sách lược
              vắn tắt.{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://www.qdnd.vn/ho-so-su-kien/ky-niem-85-nam-ngay-thanh-lap-dang-cong-san-viet-nam/sang-mai-bai-hoc-doan-ket-tu-ngay-dau-thanh-lap-dang-259683"
              >
                Đối chiếu văn kiện
              </a>
            </>
          )}
          {n === 6 && (
            <>
              Mốc cần phân biệt trong tháng 12/1946.{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://www.qdnd.vn/van-hoa/doi-song/33-so-bao-quan-doi-nhan-dan-xuat-ban-tai-mat-tran-dien-bien-phu-ket-tinh-vai-tro-bao-chi-cach-mang-trong-khang-chien-chong-phap-1042191"
              >
                Chỉ thị Toàn dân kháng chiến
              </a>{" "}
              ngày 12/12.{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://www.qdnd.vn/ky-niem-80-nam-ngay-toan-quoc-khang-chien/bao-ton-ban-thao-loi-keu-goi-toan-quoc-khang-chien-1069646"
              >
                Lời kêu gọi Toàn quốc kháng chiến
              </a>{" "}
              viết ngày 19/12, phát thanh sáng 20/12.
            </>
          )}
        </div>
      )}
    </article>
  );
}

function Assess({ n, a }: { n: number; a?: Attempt }) {
  const m = a?.checks || s.marks;
  function mark(k: string, b: boolean) {
    if (b) void hapticSuccess();
    else void hapticWarn();
    if (a) grade(s, a, k, b);
    else if (!b) review(s, k, false);
    else s.marks[k] = b;
    touchStreak(s);
    commit();
  }
  return (
    <>
      <h3>Tự đánh giá từng ý</h3>
      <p>
        Chỉ chọn “Đủ ý” khi bạn tự diễn đạt được luận điểm. Ý còn thiếu sẽ vào
        Sổ sai.
      </p>
      {keys(n).map((k) => (
        <div key={k} className="checkline">
          <details className="grow">
            <summary>{label(k)}</summary>
            <p>{card(k)[1]}</p>
            <Explanation point={k} />
          </details>
          <div className="actions">
            <button
              className={m[k] === true ? "yes" : ""}
              onClick={() => mark(k, true)}
            >
              Đủ ý
            </button>
            <button
              className={m[k] === false ? "primary" : ""}
              onClick={() => mark(k, false)}
            >
              Thiếu
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

const lessonStages = [
  ["study", "1. Đọc & Dàn ý"],
  ["practice", "2. Luyện nhớ"],
  ["assess", "3. Tự chấm"],
] as const;

type LessonStage = (typeof lessonStages)[number][0];

function normalizeLessonRoute(
  rawStage?: string,
  rawSub?: string,
): { stage: LessonStage; sub?: string } {
  if (rawStage === "read") return { stage: "study", sub: "full" };
  if (rawStage === "map") return { stage: "study", sub: "map" };
  if (rawStage === "key") return { stage: "practice", sub: "key" };
  if (rawStage === "blank") return { stage: "practice", sub: "blank" };
  if (rawStage === "sort") return { stage: "practice", sub: "sort" };
  if (rawStage === "outline") return { stage: "assess" };
  const stage: LessonStage =
    rawStage === "practice" || rawStage === "assess" ? rawStage : "study";
  return { stage, sub: rawSub };
}

function Lesson({
  n,
  rawStage,
  rawSub,
}: {
  n: number;
  rawStage: string;
  rawSub?: string;
}) {
  const q = question(n);
  const { stage, sub } = normalizeLessonRoute(rawStage, rawSub);

  const [studyTab, setStudyTab] = use<"full" | "quick" | "map" | "pdf">(
    sub === "quick" || sub === "map" || sub === "pdf" ? sub : "full",
  );
  const [practiceTab, setPracticeTab] = use<"key" | "blank" | "sort">(
    sub === "blank" || sub === "sort" ? sub : "key",
  );

  const [visible, setVisible] = use<string[]>([]);
  const [order, setOrder] = use<string[]>(() => s.drafts?.sorts?.[n] || []);
  const [randomKeys] = use(() => shuffle(keys(n)));
  const [blankInput, setBlankInput] = use<Record<string, string>>(
    () => s.drafts?.blanks?.[n] || {},
  );
  const [blankTyping, setBlankTyping] = use(false);
  const [banks] = use<Record<string, string[]>>(() =>
    Object.fromEntries(
      keys(n).map((k) => [k, wordBankOptions(allKeywords, card(k)[2])]),
    ),
  );
  const [shown, setShown] = use(false);
  const [draft, setDraft] = use(s.outlines?.[n] || "");

  function updateBlank(k: string, val: string, immediate = false) {
    const nextMap = { ...blankInput, [k]: val };
    setBlankInput(nextMap);
    s.drafts ??= {};
    s.drafts.blanks ??= {};
    s.drafts.blanks[n] = nextMap;
    setShown(false);
    save(s, immediate);
  }

  function updateSort(nextOrder: string[]) {
    setOrder(nextOrder);
    s.drafts ??= {};
    s.drafts.sorts ??= {};
    s.drafts.sorts[n] = nextOrder;
    setShown(false);
    save(s, true);
  }

  const stageIdx = lessonStages.findIndex((m) => m[0] === stage);

  return (
    <>
      <Title text={"Câu " + pad(n) + " · " + q.t} sub={q.q} back="book" />

      <div className="tabs stageTabs">
        {lessonStages.map(([p, t]) => (
          <button
            className={stage === p ? "sel" : ""}
            key={p}
            onClick={() => read(n, p)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="panel box">
        {stage === "study" && (
          <>
            <div className="line sourcesBar">
              <div className="tabs sources">
                {(
                  [
                    ["full", "Bài tổng hợp"],
                    ["quick", "Ôn nhanh"],
                    ["map", "Sơ đồ ý"],
                  ] as const
                ).map(([id, name]) => (
                  <button
                    key={id}
                    className={studyTab === id ? "sel" : ""}
                    aria-pressed={studyTab === id}
                    onClick={() => setStudyTab(id)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <button
                className={studyTab === "pdf" ? "sel" : ""}
                onClick={() =>
                  setStudyTab(studyTab === "pdf" ? "full" : "pdf")
                }
              >
                <ScrollText /> {studyTab === "pdf" ? "Đóng PDF" : "Bản PDF"}
              </button>
            </div>
            <LessonAudioCard questionNum={n} />
            <Reference n={n} subTab={studyTab} />
          </>
        )}

        {stage === "practice" && (
          <>
            <div className="tabs subStageTabs">
              {(
                [
                  ["key", "Từ khóa"],
                  ["blank", "Điền khuyết"],
                  ["sort", "Sắp xếp"],
                ] as const
              ).map(([id, name]) => (
                <button
                  key={id}
                  className={practiceTab === id ? "sel" : ""}
                  onClick={() => {
                    setPracticeTab(id);
                    setShown(false);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>

            {practiceTab === "key" && (
              <>
                <p>Tự nhớ nội dung qua từ khóa rồi chạm để đối chiếu.</p>
                {keys(n).map((k) => (
                  <button
                    className="reveal"
                    key={k}
                    onClick={() => {
                      void hapticTap();
                      setVisible(
                        visible.includes(k)
                          ? visible.filter((x) => x !== k)
                          : [...visible, k],
                      );
                    }}
                  >
                    <b>{card(k)[2]}</b>
                    {visible.includes(k) && <span>{card(k)[1]}</span>}
                  </button>
                ))}
              </>
            )}

            {practiceTab === "blank" && (
              <>
                <div className="line space">
                  <small className="grow">
                    {blankTyping
                      ? "Đang ở chế độ Tự gõ (chấp nhận không dấu). Tiến độ được lưu tạm."
                      : "Chạm mảnh từ đúng để điền nhanh (có thể chuyển sang Tự gõ)."}
                  </small>
                  <button onClick={() => setBlankTyping(!blankTyping)}>
                    {blankTyping ? <MousePointerClick /> : <Keyboard />}
                    {blankTyping ? "Chọn mảnh từ" : "Tự gõ"}
                  </button>
                </div>

                {keys(n).map((k) => {
                  const [, a, w] = card(k);
                  const currentVal = blankInput[k] || "";
                  return (
                    <div className="gap" key={k}>
                      <div>
                        {a.replace(
                          w,
                          currentVal ? ` [ ${currentVal} ] ` : " ______ ",
                        )}
                      </div>
                      {blankTyping ? (
                        <input
                          aria-label={"Điền " + k}
                          value={currentVal}
                          onChange={(e) => updateBlank(k, e.target.value, false)}
                          placeholder="Điền từ còn thiếu"
                        />
                      ) : (
                        <div className="wordBank">
                          {(banks[k] || []).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              className={
                                "wordChip " + (currentVal === opt ? "sel" : "")
                              }
                              onClick={() => {
                                void hapticTap();
                                updateBlank(
                                  k,
                                  currentVal === opt ? "" : opt,
                                  true,
                                );
                              }}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                      {shown && (
                        <b>
                          {clean(currentVal) === clean(w)
                            ? "✓ Chính xác"
                            : "Gợi ý đúng · " + w}
                        </b>
                      )}
                    </div>
                  );
                })}
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      const allRight = keys(n).every(
                        (k) => clean(blankInput[k] || "") === clean(card(k)[2]),
                      );
                      if (allRight) void hapticSuccess();
                      else void hapticTap();
                      setShown(true);
                    }}
                  >
                    Kiểm tra
                  </button>
                  <button
                    onClick={() => {
                      setBlankInput({});
                      if (s.drafts?.blanks) delete s.drafts.blanks[n];
                      setShown(false);
                      save(s, true);
                    }}
                  >
                    <RotateCcw /> Xóa nháp
                  </button>
                </div>
              </>
            )}

            {practiceTab === "sort" && (
              <>
                <p>
                  Chọn các ý theo thứ tự dàn bài. Chạm vào ý đã chọn để bỏ (thứ
                  tự đang làm được tự động lưu tạm).
                </p>
                {[...order, ...randomKeys.filter((k) => !order.includes(k))].map(
                  (k) => (
                    <button
                      className={"reveal " + (order.includes(k) ? "picked" : "")}
                      key={k}
                      onClick={() => {
                        void hapticTap();
                        updateSort(
                          order.includes(k)
                            ? order.filter((x) => x !== k)
                            : [...order, k],
                        );
                      }}
                    >
                      {order.includes(k) ? order.indexOf(k) + 1 + ". " : ""}
                      {label(k)}
                    </button>
                  ),
                )}
                <div className="actions">
                  <button
                    className="primary"
                    disabled={order.length !== randomKeys.length}
                    onClick={() => {
                      if (keys(n).join() === order.join()) void hapticSuccess();
                      else void hapticWarn();
                      setShown(true);
                    }}
                  >
                    Kiểm tra thứ tự
                  </button>
                  {order.length > 0 && (
                    <button onClick={() => updateSort([])}>
                      <RotateCcw /> Làm lại
                    </button>
                  )}
                </div>
                {shown && (
                  <p className="notice">
                    {keys(n).join() === order.join()
                      ? "Đúng thứ tự dàn ý!"
                      : "Xem lại từ vị trí " +
                        (keys(n).findIndex((x, i) => order[i] !== x) + 1) +
                        ". Mở Sơ đồ ý ở chặng 1 để đối chiếu."}
                  </p>
                )}
              </>
            )}
          </>
        )}

        {stage === "assess" && (
          <>
            <Assess n={n} />
            <details className="outlineDrawer">
              <summary>Ghi chú dàn ý nhanh (tùy chọn)</summary>
              <textarea
                placeholder="Ghi vài ý chính hoặc mốc dễ nhầm để tự kiểm tra…"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  s.outlines ??= {};
                  s.outlines[n] = e.target.value;
                  save(s);
                }}
              />
            </details>
          </>
        )}

        <div className="actions bottom">
          <button onClick={() => go("cards/" + n)}>
            <Layers />
            Ôn thẻ
          </button>
          <button onClick={() => start([n], 0, "Luyện viết", true)}>
            <PenLine />
            {s.active ? "Tiếp tục bài đang làm" : "Luyện viết"}
          </button>
          {stageIdx < lessonStages.length - 1 && (
            <button
              className="primary"
              onClick={() => read(n, lessonStages[stageIdx + 1][0])}
            >
              Tiếp · {lessonStages[stageIdx + 1][1]}
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function Wrong() {
  return (
    <>
      <Title
        text={"Sổ sai · " + missed().length + " ý"}
        sub="Đọc lại, luyện thẻ hoặc tự trả lời. Chỉ xác nhận khi đã nhớ ý mà không cần nhìn gợi ý."
      />
      {missed().length ? (
        <>
          <button className="primary space" onClick={() => go("cards/wrong")}>
            <Layers />
            Ôn các thẻ còn thiếu
          </button>
          {ids
            .filter((n) => keys(n).some((k) => s.marks[k] === false))
            .map((n) => (
              <div key={n} className="panel box space">
                <button className="text" onClick={() => read(n)}>
                  Câu {n} · {question(n).t}
                </button>
                {keys(n)
                  .filter((k) => s.marks[k] === false)
                  .map((k) => (
                    <div className="checkline" key={k}>
                      <details className="grow">
                        <summary>{card(k)[0]}</summary>
                        <p>{card(k)[1]}</p>
                        <Explanation point={k} />
                      </details>
                      <button
                        onClick={() => {
                          void hapticSuccess();
                          s.marks[k] = true;
                          touchStreak(s);
                          commit();
                        }}
                      >
                        <Check />
                        Đã thuộc
                      </button>
                    </div>
                  ))}
                <button onClick={() => start([n], 0, "Luyện viết", true)}>
                  {s.active ? "Tiếp tục bài đang làm" : "Luyện viết lại"}
                </button>
              </div>
            ))}
        </>
      ) : (
        <div className="panel box">
          <p>Chưa có ý nào cần ôn lại.</p>
          <button onClick={() => go("survey")}>Khảo sát đầu vào</button>
        </div>
      )}
    </>
  );
}

function Survey() {
  const [i, set] = use(0),
    [show, toggle] = use(false);
  const n = ids[i];
  return (
    <>
      <Title
        text="Khảo sát đầu vào"
        sub="Thử nhớ bố cục của từng câu, sau đó đối chiếu và đánh dấu từng ý."
      />
      <div className="tabs">
        {ids.map((x, j) => (
          <button
            key={x}
            className={j === i ? "sel" : ""}
            onClick={() => {
              set(j);
              toggle(false);
            }}
          >
            {keys(x).every((k) => k in s.marks) && "✓ "}Câu {x}
          </button>
        ))}
      </div>
      <div className="panel box">
        <h2>{question(n).q}</h2>
        {!show ? (
          <button className="primary bottom" onClick={() => toggle(true)}>
            Đối chiếu
          </button>
        ) : (
          <>
            <Assess key={n} n={n} />
            <button
              className="primary bottom"
              onClick={() => {
                if (i === 7) go("stats");
                else {
                  set(i + 1);
                  toggle(false);
                  scrollTo(0, 0);
                }
              }}
            >
              {i === 7 ? "Xem kết quả" : "Câu tiếp theo"}
            </button>
          </>
        )}
      </div>
    </>
  );
}

const total = (a: Attempt) => a.nums.flatMap(keys).length;
const score = (a: Attempt) => Object.values(a.checks).filter(Boolean).length;

function Log() {
  return (
    <div className="panel box">
      <h2>Lịch sử làm bài</h2>
      {!s.log.length && (
        <p>Các bài thi và bài luyện viết đã nộp sẽ xuất hiện tại đây.</p>
      )}
      {s.log.map((a) => (
        <button
          className="shortcut"
          key={a.id}
          onClick={() => go("result/" + a.id)}
        >
          <ScrollText />
          <div className="grow">
            {a.kind} · Câu {a.nums.join(" và ")}
            <small>
              {new Date(a.finish).toLocaleString("vi-VN")} ·{" "}
              {a.paper ? "Thi trên giấy" : "Tự gõ"}
            </small>
          </div>
          <small>
            {Object.keys(a.checks).length === total(a)
              ? score(a) + "/" + total(a) + " ý"
              : "Chấm tiếp"}
          </small>
          <ChevronRight />
        </button>
      ))}
    </div>
  );
}

function Exam() {
  const [r, random] = use(true),
    [ns, select] = use<number[]>([]),
    [time, set] = use(String(DEFAULT_EXAM_MINUTES)),
    [paper, setPaper] = use(true);
  return (
    <>
      <Title
        text="Phòng thi thử"
        sub="Mỗi đề gồm 2 câu tự luận khác nhau. Mặc định dùng Chế độ thi trên giấy gọn nhẹ cho điện thoại."
      />
      <Resume />
      <div className="columns">
        <div className="panel box">
          <h2>Thiết lập đề</h2>
          <div className="tabs bottom">
            <button className={r ? "sel" : ""} onClick={() => random(true)}>
              Ngẫu nhiên
            </button>
            <button className={!r ? "sel" : ""} onClick={() => random(false)}>
              Tự chọn ({ns.length}/2)
            </button>
          </div>
          {!r &&
            ids.map((n) => (
              <label className="option" key={n}>
                <input
                  type="checkbox"
                  checked={ns.includes(n)}
                  disabled={!ns.includes(n) && ns.length === 2}
                  onChange={(e) =>
                    select(
                      e.target.checked ? [...ns, n] : ns.filter((x) => x !== n),
                    )
                  }
                />
                {n}. {question(n).t}
              </label>
            ))}

          <div className="tabs">
            <button
              type="button"
              className={paper ? "sel" : ""}
              onClick={() => setPaper(true)}
            >
              Thi trên giấy (khuyên dùng)
            </button>
            <button
              type="button"
              className={!paper ? "sel" : ""}
              onClick={() => setPaper(false)}
            >
              Tự gõ bài
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void hapticTap();
              start(r ? draw() : ns, +time, "Thi thử", paper);
            }}
          >
            <label>
              Thời gian làm bài (phút)
              <input
                type="number"
                min={0}
                max={360}
                required
                value={time}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <p>
              {paper
                ? "Chế độ thi trên giấy giữ sáng màn hình, chạy đồng hồ 60 phút và hiển thị đề. Khi nộp bài bạn đối chiếu đáp án và tick trực tiếp từng ý."
                : "Nhập 0 để bỏ giới hạn thời gian. Khi hết giờ, bài tự nộp."}
            </p>
            <button
              className="primary"
              disabled={!!s.active || (!r && ns.length !== 2)}
            >
              <Play />
              Bắt đầu thi
            </button>
          </form>
        </div>
        <Log />
      </div>
    </>
  );
}

function Writing({ a }: { a: Attempt }) {
  const [now, tick] = use(Date.now()),
    [tab, setTab] = use(a.paper && a.nums.length > 1 ? -1 : 0),
    n = a.nums[Math.max(0, tab)];
  const [text, type] = use(a.texts[n] || "");
  const [confirming, ask] = use(false);

  useEffect(() => {
    void setKeepAwake(true);
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => {
      clearInterval(t);
      void setKeepAwake(false);
    };
  }, []);

  const currentQuestionNum = tab === -1 ? a.nums[0] : n;

  return (
    <div className="panel box">
      <div className="line">
        <h2>
          {a.kind} {a.paper ? "· Trên giấy" : ""}
        </h2>
        <b className="text">
          <Clock3 />
          {clock(
            a.duration ? remaining(a, now) : Math.floor((now - a.id) / 1000),
          )}
        </b>
      </div>

      <div className="tabs bottom">
        {a.nums.length > 1 && (
          <button
            className={tab === -1 ? "sel" : ""}
            onClick={() => setTab(-1)}
          >
            Cả 2 câu
          </button>
        )}
        {a.nums.map((x, j) => (
          <button
            key={x}
            className={j === tab ? "sel" : ""}
            onClick={() => {
              setTab(j);
              type(a.texts[x] || "");
            }}
          >
            Câu {x}
            {a.texts[x]?.trim() ? " •" : ""}
          </button>
        ))}
      </div>

      {tab === -1 ? (
        <div className="paperPrompts">
          {a.nums.map((num, idx) => (
            <div className="paperPromptCard" key={num}>
              <span className="pill">Đề {idx + 1} · Câu {num}</span>
              <h3>{question(num).q}</h3>
            </div>
          ))}
        </div>
      ) : (
        <h3>{question(currentQuestionNum).q}</h3>
      )}

      {a.paper ? (
        <details className="outlineDrawer" open={false}>
          <summary>Ghi chú dàn ý nhanh (tùy chọn)</summary>
          <p className="hint">
            Bạn viết bài trực tiếp ra giấy; có thể ghi nháp vài ý cho Câu{" "}
            {currentQuestionNum} tại đây nếu cần.
          </p>
          <textarea
            className="paper"
            value={a.texts[currentQuestionNum] || ""}
            placeholder={`Ghi chú nhanh cho Câu ${currentQuestionNum}…`}
            onChange={(e) => {
              if (a.duration && !remaining(a)) return submit(true);
              a.texts[currentQuestionNum] = e.target.value;
              type(e.target.value);
              save(s);
            }}
          />
        </details>
      ) : (
        <textarea
          className="paper"
          value={text}
          placeholder="Viết bài của bạn tại đây…"
          onChange={(e) => {
            if (a.duration && !remaining(a)) return submit(true);
            a.texts[currentQuestionNum] = e.target.value;
            type(e.target.value);
            save(s);
          }}
        />
      )}

      <div className="line bottom">
        <small>
          {a.paper
            ? "Màn hình đang được giữ sáng"
            : `${text.trim() ? text.trim().split(/\s+/).length : 0} từ · Tự động lưu`}
        </small>
        <div className="actions">
          <button onClick={() => go("home")}>Tạm rời</button>
          <button className="primary" onClick={() => ask(true)}>
            Nộp & Đối chiếu
          </button>
        </div>
      </div>

      {confirming && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => ask(false)}
        >
          <h2>{a.paper ? "Kết thúc làm bài & đối chiếu?" : "Nộp bài và tự chấm?"}</h2>
          <p>
            {a.paper
              ? "Hệ thống sẽ dừng đồng hồ và mở ngay bảng đối chiếu đáp án để bạn tự tick Đủ ý / Thiếu cho từng luận điểm."
              : `Bạn đã viết ${a.nums.filter((x) => a.texts[x]?.trim()).length}/${a.nums.length} câu. Câu bỏ trống sẽ được ghi vào Sổ sai.`}
          </p>
          <div className="actions">
            <button onClick={() => ask(false)}>Làm tiếp</button>
            <button className="primary" onClick={() => submit()}>
              Xác nhận nộp
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}

function Result({ a }: { a: Attempt }) {
  const left = total(a) - Object.keys(a.checks).length;
  return (
    <>
      <Title
        text={a.kind + " · Câu " + a.nums.join(" và ")}
        back="exam"
        sub={
          (a.expired ? "Đã hết giờ. " : "") +
          "Thời gian làm bài " +
          clock(Math.round((a.finish - a.id) / 1000)) +
          ". Tự đối chiếu theo ý, không quy đổi ra điểm thi."
        }
      />
      <div className="notice">
        {score(a)}/{total(a)} ý đạt ·{" "}
        {left ? "Còn " + left + " ý chưa tự chấm." : "Đã chấm xong."}{" "}
        {s.log[0] !== a ? "Kết quả mới hơn được ưu tiên khi trùng ý." : ""}
      </div>
      {a.nums.map((n) => (
        <section className="panel box space" key={n}>
          <h2>
            Câu {n}. {question(n).q}
          </h2>
          {a.texts[n]?.trim() && (
            <>
              <h3>{a.paper ? "Ghi chú dàn ý của bạn" : "Bài của bạn"}</h3>
              <div className="answer">{a.texts[n]?.trim()}</div>
            </>
          )}
          <details open={!!a.paper}>
            <summary>Đọc đáp án tham khảo</summary>
            <Reference n={n} subTab="quick" />
          </details>
          {a.paper || a.texts[n]?.trim() ? (
            <Assess n={n} a={a} />
          ) : (
            <p>Câu bỏ trống đã được ghi nhận thiếu toàn bộ ý.</p>
          )}
        </section>
      ))}
      <div className="actions">
        <button onClick={() => go("wrong")}>Mở Sổ sai</button>
        <button className="primary" onClick={() => go("exam")}>
          Về phòng thi
        </button>
      </div>
    </>
  );
}

function StatsPage() {
  return (
    <>
      <Title
        text="Thống kê học tập"
        sub="Tiến độ là tỉ lệ ý bạn tự xác nhận đã thuộc trên 44 luận điểm. Một câu hoàn thành khi bạn nhớ đủ các ý."
      />
      <div className="columns">
        <div>
          <div className="panel box space">
            <h2>Từng câu hỏi</h2>
            {ids.map((n) => (
              <button
                key={n}
                className="stat"
                onClick={() => read(n, "assess")}
              >
                <div className="line">
                  <span>
                    Câu {n} · {question(n).t}
                  </span>
                  <b>
                    {done(n)}/{keys(n).length}
                  </b>
                </div>
                <Bar value={pct(done(n), keys(n).length)} />
              </button>
            ))}
          </div>
          <Log />
        </div>
        <aside>
          <Stats />
          <div className="panel box">
            <h2>Hoạt động</h2>
            <p>{s.log.filter((a) => a.kind === "Thi thử").length} đề đã nộp</p>
            <p>{s.seen.length} câu đã mở</p>
            <p>
              {all.filter((k) => s.due[k] > Date.now()).length} thẻ chưa đến hạn
            </p>
            <button onClick={() => go("plan")}>Lập lịch học</button>
          </div>
        </aside>
      </div>
    </>
  );
}

function Plan() {
  const [end, set] = use(
      s.plan?.end || date(new Date(Date.now() + 7 * 86400000)),
    ),
    [mins, change] = use(String(s.plan?.minutes || 90));
  const p = s.plan;
  return (
    <>
      <Title
        text="Lộ trình học"
        sub="Ưu tiên câu còn thiếu nhiều ý khi tạo lịch. Ngày thi được dành riêng, trừ khi bạn chọn thi hôm nay."
      />
      <form
        className="panel box actions space"
        onSubmit={(e) => {
          e.preventDefault();
          const priority = (n: number) =>
            keys(n).filter((k) => s.marks[k] === false).length * 10 -
            done(n) / keys(n).length;
          s.plan = {
            start: date(),
            end,
            minutes: +mins,
            order: [...ids].sort((a, b) => priority(b) - priority(a)),
          };
          commit();
        }}
      >
        <label>
          Ngày thi
          <input
            type="date"
            min={date()}
            required
            value={end}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Phút học mỗi ngày
          <input
            type="number"
            min={10}
            max={720}
            required
            value={mins}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <button className="primary">
          {p ? "Xếp lại từ hôm nay" : "Tạo lịch"}
        </button>
      </form>
      {p && (
        <>
          <h2 className="space">Thi ngày {vn(p.end)}</h2>
          {schedule(p.start, p.end, p.minutes, p.order).map(
            ({ day, list, time }) => (
              <div className="space" key={day}>
                <h3>
                  {day === date() ? "Hôm nay · " : ""}
                  {vn(day)} · {time} phút/câu · {list.filter(full).length}/
                  {list.length} đã thuộc
                </h3>
                <Rows list={list} />
              </div>
            ),
          )}
          {Date.parse(p.end) - Date.parse(p.start) > 8 * 86400000 && (
            <div className="notice">
              Sau 8 buổi, dùng {p.minutes} phút mỗi ngày trước thi để ôn Sổ sai
              và làm đề ngẫu nhiên.
            </div>
          )}
          <button onClick={() => go("exam")}>Thi thử</button>
        </>
      )}
    </>
  );
}

function Focus() {
  const [min, set] = use("25"),
    [paused, pause] = use(s.paused || 0),
    [now, tick] = use(Date.now());

  useEffect(() => {
    void setKeepAwake(!!s.focus);
    const t = setInterval(() => tick(Date.now()), 500);
    return () => {
      clearInterval(t);
      void setKeepAwake(false);
    };
  }, [s.focus]);

  const left = s.focus
    ? Math.max(0, Math.ceil((s.focus - now) / 1000))
    : paused || Number(min) * 60;
  return (
    <>
      <Title
        text="Đồng hồ tập trung"
        sub="Giữ sáng màn hình khi đang chạy và reo chuông + rung khi hết giờ."
      />
      <div className="panel box">
        <label>
          Thời lượng (phút)
          <input
            type="number"
            min="1"
            max="180"
            value={min}
            disabled={!!(paused || s.focus)}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <h1>{clock(left)}</h1>
        <div className="actions">
          <button
            className="primary"
            disabled={!Number.isInteger(+min) || +min < 1 || +min > 180}
            onClick={() => {
              void hapticTap();
              if (s.focus) {
                pause(left);
                s.paused = left;
                s.focus = 0;
              } else {
                s.focus = Date.now() + left * 1000;
                pause(0);
                s.paused = 0;
              }
              commit();
            }}
          >
            {s.focus ? (
              <>
                <Pause />
                Tạm dừng
              </>
            ) : (
              <>
                <Play />
                {paused ? "Tiếp tục" : "Bắt đầu"}
              </>
            )}
          </button>
          <button
            onClick={() => {
              s.focus = 0;
              s.paused = 0;
              pause(0);
              commit();
            }}
          >
            Đặt lại
          </button>
          <button onClick={() => go("book")}>Học bài</button>
        </div>
      </div>
    </>
  );
}

function Config() {
  const [msg, say] = use("");
  const [codeInput, setCodeInput] = use("");
  const rem = s.reminder || { enabled: false, hour: 20, minute: 30 };
  const [remTime, setRemTime] = use(
    pad(rem.hour) + ":" + pad(rem.minute),
  );

  const progressCode = encodeProgress(s);

  function backupJson() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(s)], { type: "application/json" }),
    );
    a.download = "HUST-History-" + date() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(progressCode);
      void hapticSuccess();
      say("Đã sao chép mã tiến độ vào bộ nhớ tạm.");
    } catch {
      say("Không tự sao chép được — hãy chạm giữ vào ô mã bên dưới để copy.");
    }
  }

  function applyCode() {
    try {
      const restored = decodeProgress(codeInput, s);
      if (
        !confirm(
          "Khôi phục trạng thái thuộc bài, thẻ nhớ và Streak từ mã này?",
        )
      ) {
        return;
      }
      s = restored;
      applyTheme(s.theme || "light");
      commit();
      void hapticSuccess();
      setCodeInput("");
      say("Đã khôi phục tiến độ từ mã thành công!");
    } catch (err) {
      void hapticWarn();
      say(err instanceof Error ? err.message : "Mã tiến độ không hợp lệ.");
    }
  }

  async function updateReminder(enabled: boolean, hhmm: string) {
    const [hh, mm] = hhmm.split(":").map(Number);
    const hour = Number.isInteger(hh) ? hh : 20;
    const minute = Number.isInteger(mm) ? mm : 30;
    s.reminder = { enabled, hour, minute };
    commit();
    const res = await syncDailyReminder(enabled, hour, minute);
    if (!res.ok && enabled) {
      s.reminder = { enabled: false, hour, minute };
      commit();
    }
    say(res.message);
  }

  const currentTheme: ThemeMode = s.theme || "light";

  return (
    <>
      <Title text="Cài đặt và dữ liệu" />
      <div className="panel box">
        <h2>Giao diện & Đọc đêm</h2>
        <div className="tabs">
          {THEMES.map((t) => (
            <button
              key={t}
              className={currentTheme === t ? "sel" : ""}
              onClick={() => {
                void hapticTap();
                s.theme = t;
                applyTheme(t);
                commit();
              }}
            >
              {t === "light" ? (
                <Sun />
              ) : t === "dark" ? (
                <Moon />
              ) : (
                <BookOpen />
              )}
              {THEME_LABELS[t]}
            </button>
          ))}
        </div>
        <label className="option">
          <input
            type="checkbox"
            checked={s.large}
            onChange={() => {
              s.large = !s.large;
              commit();
            }}
          />
          Chữ lớn cho đáp án và bài viết
        </label>

        <h2>Nhắc ôn hàng ngày</h2>
        <div className="reminderBox">
          <label className="option grow">
            <input
              type="checkbox"
              checked={rem.enabled}
              onChange={(e) => void updateReminder(e.target.checked, remTime)}
            />
            <Bell size={18} /> Bật thông báo nhắc ôn mỗi ngày
          </label>
          <input
            type="time"
            aria-label="Giờ nhắc ôn"
            value={remTime}
            onChange={(e) => {
              setRemTime(e.target.value);
              if (rem.enabled) void updateReminder(true, e.target.value);
            }}
          />
        </div>

        <h2>Chuyển tiến độ nhanh (Sao chép / Dán mã)</h2>
        <p>
          Dùng mã ngắn dưới đây để gửi qua Zalo/Messenger hoặc đồng bộ sang
          máy khác mà không cần gửi file.
        </p>
        <input
          aria-label="Mã tiến độ hiện tại"
          readOnly
          value={progressCode}
          onFocus={(e) => e.currentTarget.select()}
        />
        <div className="actions space">
          <button className="primary" onClick={() => void copyCode()}>
            <Copy /> Sao chép mã tiến độ
          </button>
        </div>

        <label>
          Dán mã tiến độ từ thiết bị khác
          <input
            placeholder="Dán mã HH1-..."
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
        </label>
        <button disabled={!codeInput.trim()} onClick={applyCode}>
          <ClipboardPaste /> Khôi phục từ mã
        </button>

        {msg && (
          <p className="notice" role="status">
            {msg}
          </p>
        )}

        <details className="outlineDrawer">
          <summary>Nâng cao · Sao lưu tệp JSON & Lưu trữ</summary>
          <p>
            Bộ nhớ hiện tại: <b>{storage}</b>. Bản sao JSON lưu toàn bộ cả
            lịch sử bài thi và ghi chú dàn ý.
          </p>
          <div className="actions">
            <button onClick={backupJson}>
              <Download />
              Xuất file JSON
            </button>
            <label className="button">
              <Upload />
              Nhập file JSON
              <input
                className="upload"
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  try {
                    const d = JSON.parse(await file.text());
                    if (!valid(d)) throw Error();
                    if (
                      confirm(
                        "Thay thế toàn bộ tiến độ hiện tại bằng bản sao JSON đã chọn?",
                      )
                    ) {
                      s = d;
                      applyTheme(s.theme || "light");
                      commit();
                      say("Khôi phục tệp JSON thành công.");
                    }
                  } catch {
                    say(
                      "Tệp JSON không hợp lệ. Dữ liệu hiện tại được giữ nguyên.",
                    );
                  }
                }}
              />
            </label>
          </div>
        </details>

        <h2>Về HUST History</h2>
        <p>
          Công cụ tự học độc lập dành cho sinh viên HUST. Các câu 2, 3, 5, 6, 8,
          11 sử dụng đáp án từ tài liệu Hust Bro (Lịch sử Đảng kỳ 2025.2). Câu
          14 và 15 theo câu 7 và 8 trong Lịch_sử_đảng.pdf của CLB Hỗ trợ Học
          tập Bách khoa, trang 10–12.
        </p>
      </div>
    </>
  );
}

function Header({ p }: { p: string }) {
  const [time, tick] = use(Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const current =
    (
      {
        lesson: "book",
        timeline: "book",
        result: "exam",
        stats: "home",
        plan: "home",
        survey: "home",
        cheatsheet: "home",
      } as Record<string, string>
    )[p] || p;
  return (
    <header>
      <div className="wrap head">
        <a className="brand" href="#home">
          <span>
            <BookOpen />
            <Star fill="currentColor" />
          </span>
          HUST <em>History</em>
        </a>
        {p !== "write" && (
          <nav>
            {nav.map(([v, t, I]) => (
              <a
                className={current === v ? "active" : ""}
                href={"#" + v}
                key={v}
              >
                <I />
                {t}
              </a>
            ))}
          </nav>
        )}
        <div className="actions tools">
          {p !== "write" && s.active && (
            <button className="text" onClick={() => go("write")}>
              Làm tiếp
            </button>
          )}
          {p !== "write" && (
            <>
              <button
                className="bare"
                title="Đồng hồ tập trung"
                onClick={() => go("focus")}
              >
                <Timer />
                {s.focus > 0 &&
                  clock(Math.max(0, Math.ceil((s.focus - time) / 1000)))}
              </button>
              <button
                className="bare"
                title="Cài đặt"
                onClick={() => go("config")}
              >
                <Settings />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function App() {
  const [, redraw] = use(0);
  refresh = () => redraw((n) => n + 1);
  const [note, notify] = use("");

  useEffect(() => {
    let lastBackPress = 0;

    const route = () => {
      scrollTo(0, 0);
      refresh();
    };

    const tick = () => {
      if (s.active?.duration && !remaining(s.active)) submit(true);
      if (s.focus && s.focus <= Date.now()) {
        s.focus = 0;
        playBeep();
        void hapticAlert();
        commit();
        notify("Đã hết phiên tập trung. Hãy nghỉ một chút.");
      }
    };

    const handleHardwareBack = () => {
      const [page = "home"] = (location.hash.slice(1) || "home").split("/");
      if (page === "lesson" || page === "timeline") {
        go("book");
        return;
      }
      if (page === "result") {
        go("exam");
        return;
      }
      if (page === "write") {
        if (confirm("Tạm rời phòng thi? Đồng hồ và bài làm vẫn được giữ.")) {
          flushSave();
          go("home");
        }
        return;
      }
      if (page !== "home" && page !== "") {
        go("home");
        return;
      }
      const now = Date.now();
      if (now - lastBackPress < BACK_EXIT_WINDOW_MS) {
        flushSave();
        exitAndroidApp();
        return;
      }
      lastBackPress = now;
      notify("Bấm Back thêm lần nữa để thoát ứng dụng.");
    };

    const unregNative = registerAppLifecycle({
      onBackground: () => flushSave(),
      onBack: handleHardwareBack,
    });

    window.addEventListener("hashchange", route);
    window.addEventListener("nostorage", route);
    document.addEventListener("visibilitychange", tick);
    tick();
    const t = setInterval(tick, 500);
    return () => {
      clearInterval(t);
      unregNative();
      window.removeEventListener("hashchange", route);
      window.removeEventListener("nostorage", route);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const [p = "home", id, mode, sub] = (location.hash.slice(1) || "home").split(
    "/",
  );
  const a = s.log.find((v) => v.id === +id);

  const view =
    p === "book" ? (
      <Book />
    ) : p === "lesson" && ids.includes(+id) ? (
      <Lesson
        key={id + "-" + mode + "-" + (sub || "")}
        n={+id}
        rawStage={mode || "study"}
        rawSub={sub}
      />
    ) : p === "cards" ? (
      <SwipeDeck
        key={id || "all"}
        filter={id || "all"}
        s={s}
        cards={cards}
        onNavigate={go}
        onReadQuestion={(n) => read(n)}
        onRateCard={(k, ok) => {
          review(s, k, ok);
          touchStreak(s);
          commit();
        }}
      />
    ) : p === "exam" ? (
      <Exam />
    ) : p === "write" && s.active ? (
      <Writing a={s.active} />
    ) : p === "result" && a ? (
      <Result a={a} />
    ) : p === "wrong" ? (
      <Wrong />
    ) : p === "timeline" ? (
      <Timeline />
    ) : p === "cheatsheet" ? (
      <CheatsheetView
        onBack={() => go("home")}
        onOpenQuestion={(n) => read(n)}
      />
    ) : p === "stats" ? (
      <StatsPage />
    ) : p === "survey" ? (
      <Survey />
    ) : p === "plan" ? (
      <Plan />
    ) : p === "focus" ? (
      <Focus />
    ) : p === "config" ? (
      <Config />
    ) : (
      <Home />
    );

  return (
    <>
      <Header p={p} />
      <main
        key={location.hash}
        className={
          "wrap " +
          (s.large ? "large " : "") +
          (["home", "stats", "exam", ""].includes(p) ? "" : "compact")
        }
      >
        {storage.startsWith("Chỉ") && (
          <div className="notice">
            {storage} · hãy xuất mã hoặc tệp sao lưu trước khi đóng ứng dụng.
          </div>
        )}
        {note && (
          <button className="notice" onClick={() => notify("")}>
            {note}
            <X />
          </button>
        )}
        {view}
      </main>
      <MiniAudioBar onOpenQuestion={(n) => read(n)} />
      <footer className="wrap">
        HUST History · Phiên bản Android{" "}
        {p !== "write" && (
          <button className="text" onClick={() => go("config")}>
            Nguồn và dữ liệu
          </button>
        )}
      </footer>
    </>
  );
}

load().then((d) => {
  s = d;
  applyTheme(s.theme || "light");
  createRoot(document.getElementById("root")!).render(<App />);
});
