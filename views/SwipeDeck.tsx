import { useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { SWIPE_THRESHOLD_PX } from "../config.ts";
import {
  all,
  ids,
  keys,
  quickReviewQueue,
  shuffle,
  type Data,
} from "../core.ts";
import { hapticSuccess, hapticTap, hapticWarn } from "../native.ts";

export function SwipeDeck({
  filter,
  s,
  cards,
  onNavigate,
  onReadQuestion,
  onRateCard,
}: {
  filter: string;
  s: Data;
  cards: string[][];
  onNavigate: (path: string) => void;
  onReadQuestion: (n: number) => void;
  onRateCard: (k: string, ok: boolean) => void;
}) {
  const buildQueue = (f: string) => {
    if (f === "quick") return quickReviewQueue(s);
    if (f === "due") return all.filter((k) => !(s.due[k] > Date.now()));
    if (f === "wrong") return all.filter((k) => s.marks[k] === false);
    if (ids.includes(+f)) return keys(+f);
    return all;
  };

  const [list, setList] = useState<string[]>(() => buildQueue(filter));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ x: number; y: number; moved: boolean } | null>(
    null,
  );

  const cardByKey = (key: string) => cards[all.indexOf(key)];
  const k = list[i];

  function reset(arr: string[]) {
    setList(arr);
    setI(0);
    setFlip(false);
    setDragX(0);
  }

  function move(j: number) {
    setFlip(false);
    setDragX(0);
    setI(j);
  }

  function rate(ok: boolean) {
    if (!k) return;
    if (ok) void hapticSuccess();
    else void hapticWarn();
    onRateCard(k, ok);
    move(i + 1);
  }

  const swipeHint =
    dragX > 28 ? "right" : dragX < -28 ? "left" : "";

  const pctDone = list.length ? Math.round((100 * i) / list.length) : 0;

  return (
    <>
      <div className="title">
        <button className="text" onClick={() => onNavigate("home")}>
          <ChevronLeft /> Tổng quan
        </button>
        <h1>
          {filter === "quick" ? "Ôn nhanh 5 phút" : "Thẻ ghi nhớ"}
        </h1>
        <p>
          Chạm thẻ để lật · Vuốt phải = Đã nhớ · Vuốt trái = Cần ôn. Thẻ đã nhớ
          được hẹn ôn sau 1, 3, 7, 14 rồi 30 ngày.
        </p>
      </div>

      <div className="line space">
        <select
          aria-label="Bộ thẻ"
          value={filter}
          onChange={(e) => onNavigate("cards/" + e.target.value)}
        >
          <option value="quick">Ôn nhanh hôm nay (5–10 thẻ)</option>
          <option value="all">Tất cả 44 thẻ</option>
          <option value="due">Đến hạn và chưa học</option>
          <option value="wrong">Sổ sai</option>
          {ids.map((n) => (
            <option key={n} value={n}>
              Câu {n}
            </option>
          ))}
        </select>
        <button onClick={() => reset(shuffle(buildQueue(filter)))}>
          <Shuffle /> Trộn thẻ
        </button>
      </div>

      {k ? (
        <>
          <div className="bar">
            <div style={{ width: pctDone + "%" }} />
          </div>

          <div
            className={
              "panel flash swipeCard " +
              (flip ? "flipped " : "") +
              (swipeHint ? "swipe-" + swipeHint : "")
            }
            role="button"
            tabIndex={0}
            aria-label="Thẻ ghi nhớ, chạm để lật hoặc vuốt trái phải"
            style={{
              transform: `translate3d(${dragX}px, 0, 0) rotate(${dragX * 0.04}deg)`,
              transition: dragging
                ? "none"
                : "transform 0.22s ease, background 0.16s, border-color 0.16s",
            }}
            onPointerDown={(e) => {
              startRef.current = { x: e.clientX, y: e.clientY, moved: false };
              setDragging(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
            }}
            onPointerMove={(e) => {
              if (!startRef.current) return;
              const dx = e.clientX - startRef.current.x;
              const dy = e.clientY - startRef.current.y;
              if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
                startRef.current.moved = true;
              }
              if (Math.abs(dx) > Math.abs(dy) * 0.8) {
                setDragX(dx);
              }
            }}
            onPointerUp={() => {
              const st = startRef.current;
              startRef.current = null;
              setDragging(false);
              if (!st) return;
              if (dragX >= SWIPE_THRESHOLD_PX) {
                rate(true);
                return;
              }
              if (dragX <= -SWIPE_THRESHOLD_PX) {
                rate(false);
                return;
              }
              setDragX(0);
              if (!st.moved) {
                void hapticTap();
                setFlip((v) => !v);
              }
            }}
            onPointerCancel={() => {
              startRef.current = null;
              setDragging(false);
              setDragX(0);
            }}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                void hapticTap();
                setFlip((v) => !v);
              } else if (e.key === "ArrowRight") {
                rate(true);
              } else if (e.key === "ArrowLeft") {
                rate(false);
              }
            }}
          >
            <div className="line swipeTop">
              <span className="eyebrow">
                Câu {parseInt(k)} · Thẻ {i + 1}/{list.length}
              </span>
              {swipeHint === "right" && (
                <span className="swipeBadge good">Đã nhớ →</span>
              )}
              {swipeHint === "left" && (
                <span className="swipeBadge warn">← Cần ôn</span>
              )}
            </div>
            <h2>{cardByKey(k)[flip ? 1 : 0]}</h2>
            <small>
              <RotateCcw /> Chạm để lật · Vuốt trái/phải để chấm
            </small>
          </div>

          <div className="actions center swipeActions">
            <button disabled={!i} onClick={() => move(i - 1)} aria-label="Thẻ trước">
              <ChevronLeft /> Trước
            </button>
            <button className="warnBtn" onClick={() => rate(false)}>
              Cần ôn
            </button>
            <button className="primary" onClick={() => rate(true)}>
              <Check /> Đã nhớ
            </button>
            <button onClick={() => move(i + 1)} aria-label="Thẻ sau">
              Sau <ChevronRight />
            </button>
          </div>

          <p className="center">
            <button
              className="text"
              onClick={() => onReadQuestion(parseInt(k))}
            >
              Xem lại câu {parseInt(k)}
            </button>
          </p>
        </>
      ) : (
        <div className="panel box">
          <h2>
            {list.length ? "Hoàn thành lượt ôn thẻ!" : "Không có thẻ trong bộ này"}
          </h2>
          <p>
            Thẻ chọn “Cần ôn” được lưu trong Sổ sai. Khi ôn xong, bạn có thể
            vào Đề cương hoặc Sổ sai để kiểm tra lại.
          </p>
          <div className="actions">
            <button
              className="primary"
              onClick={() => reset(buildQueue(filter))}
            >
              <Sparkles /> Ôn lượt mới
            </button>
            <button onClick={() => onNavigate("wrong")}>
              <Layers /> Mở Sổ sai
            </button>
          </div>
        </div>
      )}
    </>
  );
}
