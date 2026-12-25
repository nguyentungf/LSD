import { useEffect, useState } from "react";
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Timer,
} from "lucide-react";
import {
  formatSleepRemaining,
  getAudioState,
  playQuestionAudio,
  setAudioAutoNext,
  setAudioRate,
  setAudioSleepTimer,
  skipAudioQuestion,
  stopAudio,
  subscribeAudio,
  togglePauseAudio,
  type AudioRate,
  type AudioSourceMode,
  type SleepTimerMinutes,
} from "../audio.ts";
import { SLEEP_TIMERS_MIN, TTS_RATES } from "../config.ts";
import { question } from "../core.ts";

export function useAudioController() {
  const [audio, setAudio] = useState(getAudioState);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const unsub = subscribeAudio(() => setAudio({ ...getAudioState() }));
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, []);

  return { audio, now };
}

export function LessonAudioCard({ questionNum }: { questionNum: number }) {
  const { audio, now } = useAudioController();
  const [sourceMode, setSourceMode] = useState<AudioSourceMode>(audio.mode);
  const isCurrent = audio.active && audio.questionNum === questionNum;
  const sleepLeft = formatSleepRemaining(audio.sleepUntil, now);

  return (
    <div className="audioCard">
      <div className="line">
        <div className="eyebrow">
          <Headphones /> Nghe ôn thụ động (TTS)
        </div>
        {sleepLeft && (
          <span className="pill">
            <Timer /> Tắt sau {sleepLeft}
          </span>
        )}
      </div>

      <div className="tabs audioTabs">
        {(
          [
            ["quick", "Đọc Ôn nhanh"],
            ["full", "Đọc Bài tổng hợp"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            className={sourceMode === m ? "sel" : ""}
            onClick={() => {
              setSourceMode(m);
              if (isCurrent) void playQuestionAudio(questionNum, m);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="actions">
        <button
          className="primary"
          onClick={() => {
            if (isCurrent) void togglePauseAudio();
            else void playQuestionAudio(questionNum, sourceMode);
          }}
        >
          {isCurrent && audio.playing ? <Pause /> : <Play />}
          {isCurrent
            ? audio.playing
              ? "Tạm dừng"
              : "Nghe tiếp"
            : "Phát bài này"}
        </button>

        {TTS_RATES.map((r: AudioRate) => (
          <button
            key={r}
            className={audio.rate === r ? "sel" : ""}
            onClick={() => void setAudioRate(r)}
          >
            {r}x
          </button>
        ))}
      </div>

      <div className="actions bottomSmall">
        <label className="option compactOption">
          <input
            type="checkbox"
            checked={audio.autoNext}
            onChange={(e) => setAudioAutoNext(e.target.checked)}
          />
          Tự chuyển câu tiếp theo
        </label>
        <div className="actions">
          {SLEEP_TIMERS_MIN.map((m: SleepTimerMinutes) => (
            <button
              key={m}
              className={audio.sleepMinutes === m ? "sel" : ""}
              onClick={() => setAudioSleepTimer(m)}
            >
              {m === 0 ? "Không hẹn giờ" : `${m} phút`}
            </button>
          ))}
        </div>
      </div>

      {audio.error && <p className="errText">{audio.error}</p>}
    </div>
  );
}

export function MiniAudioBar({
  onOpenQuestion,
}: {
  onOpenQuestion: (n: number) => void;
}) {
  const { audio, now } = useAudioController();
  if (!audio.active) return null;
  const q = question(audio.questionNum);
  const sleepLeft = formatSleepRemaining(audio.sleepUntil, now);

  return (
    <div className="miniAudio" role="region" aria-label="Trình phát ôn bài">
      <button
        className="grow bare miniTitle"
        onClick={() => onOpenQuestion(audio.questionNum)}
      >
        <Headphones />
        <div className="grow">
          <strong>
            Câu {audio.questionNum} · {q.t}
          </strong>
          <small>
            {audio.mode === "quick" ? "Ôn nhanh" : "Bài tổng hợp"} ·{" "}
            {audio.rate}x
            {sleepLeft ? ` · Tắt ${sleepLeft}` : ""}
          </small>
        </div>
      </button>
      <div className="actions miniCtrls">
        <button
          className="bare"
          aria-label="Câu trước"
          onClick={() => void skipAudioQuestion(-1)}
        >
          <SkipBack />
        </button>
        <button
          className="primary miniPlay"
          aria-label={audio.playing ? "Tạm dừng" : "Phát tiếp"}
          onClick={() => void togglePauseAudio()}
        >
          {audio.playing ? <Pause /> : <Play />}
        </button>
        <button
          className="bare"
          aria-label="Câu sau"
          onClick={() => void skipAudioQuestion(1)}
        >
          <SkipForward />
        </button>
        <button
          className="bare"
          aria-label="Dừng nghe"
          onClick={() => void stopAudio()}
        >
          <Square />
        </button>
      </div>
    </div>
  );
}
