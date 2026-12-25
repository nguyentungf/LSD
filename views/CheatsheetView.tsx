import { useState } from "react";
import { AlertTriangle, BookOpen, ChevronLeft } from "lucide-react";
import { CHEAT_CATEGORIES, CHEAT_ITEMS } from "../cheatsheet.ts";

export function CheatsheetView({
  onBack,
  onOpenQuestion,
}: {
  onBack: () => void;
  onOpenQuestion: (n: number) => void;
}) {
  const [cat, setCat] = useState<string>("Tất cả");
  const filtered =
    cat === "Tất cả"
      ? CHEAT_ITEMS
      : CHEAT_ITEMS.filter((item) => item.category === cat);

  return (
    <>
      <div className="title">
        <button className="text" onClick={onBack}>
          <ChevronLeft /> Tổng quan
        </button>
        <h1>Chống nhầm trước giờ thi</h1>
        <p>
          Tổng hợp nhanh các mốc ngày, cặp khái niệm dễ đảo ngược và bộ số
          trọng tâm giữa 8 câu.
        </p>
      </div>
      <div className="tabs">
        {CHEAT_CATEGORIES.map((c) => (
          <button
            key={c}
            className={cat === c ? "sel" : ""}
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="cheatGrid">
        {filtered.map((item) => (
          <section className="panel box cheatCard" key={item.id}>
            <div className="line">
              <span className="pill">{item.category}</span>
              <button
                className="text"
                onClick={() => onOpenQuestion(item.questionNum)}
              >
                <BookOpen /> Mở Câu {item.questionNum}
              </button>
            </div>
            <h2>{item.title}</h2>
            <div className="trapNote">
              <AlertTriangle />
              <span>{item.trap}</span>
            </div>
            <div className="cheatPairs">
              {item.pairs.map(([k, v]) => (
                <div className="cheatRow" key={k}>
                  <b>{k}</b>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
