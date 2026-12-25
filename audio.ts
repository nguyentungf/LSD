import cardsRaw from "./cards.txt?raw";
import { all, ids, keys, pad, question } from "./core.ts";
import { speakChunk, splitSpeechChunks, stopTts } from "./native.ts";

export type AudioSourceMode = "quick" | "full";
export type AudioRate = 1 | 1.25 | 1.5;
export type SleepTimerMinutes = 0 | 15 | 30;

export type AudioState = {
  active: boolean;
  playing: boolean;
  questionNum: number;
  mode: AudioSourceMode;
  rate: AudioRate;
  autoNext: boolean;
  sleepMinutes: SleepTimerMinutes;
  sleepUntil: number;
  chunkIndex: number;
  chunkTotal: number;
  error: string;
};

const cardRows = cardsRaw
  .trim()
  .split("\n")
  .map((line) => line.split("|"));

function buildQuestionScript(n: number, mode: AudioSourceMode): string[] {
  const q = question(n);
  const parts: string[] = [
    `Câu ${n}: ${q.t}. Câu hỏi: ${q.q}`,
  ];
  if (mode === "quick") {
    keys(n).forEach((k, idx) => {
      const idxInCards = all.indexOf(k);
      const ans = idxInCards >= 0 ? cardRows[idxInCards]?.[1] || "" : "";
      parts.push(`Ý ${idx + 1}: ${q.h[idx]}. ${ans}`);
    });
  } else {
    parts.push(q.intro);
    q.body.forEach((paras, idx) => {
      parts.push(`Luận điểm ${idx + 1}: ${q.h[idx]}. ${paras.join(" ")}`);
    });
    parts.push(`Kết luận: ${q.ending}`);
  }
  return parts.flatMap((p) => splitSpeechChunks(p));
}

let state: AudioState = {
  active: false,
  playing: false,
  questionNum: ids[0],
  mode: "quick",
  rate: 1,
  autoNext: true,
  sleepMinutes: 0,
  sleepUntil: 0,
  chunkIndex: 0,
  chunkTotal: 0,
  error: "",
};

let currentChunks: string[] = [];
let sessionToken = 0;
let sleepTimeout: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeAudio(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAudioState(): AudioState {
  return state;
}

function clearSleep() {
  if (sleepTimeout !== undefined) {
    clearTimeout(sleepTimeout);
    sleepTimeout = undefined;
  }
}

async function runLoop(token: number) {
  while (token === sessionToken && state.active && state.playing) {
    if (state.sleepUntil && Date.now() >= state.sleepUntil) {
      await stopAudio();
      return;
    }
    if (state.chunkIndex >= currentChunks.length) {
      if (state.autoNext) {
        const idx = ids.indexOf(state.questionNum);
        if (idx >= 0 && idx + 1 < ids.length) {
          const nextNum = ids[idx + 1];
          currentChunks = buildQuestionScript(nextNum, state.mode);
          state = {
            ...state,
            questionNum: nextNum,
            chunkIndex: 0,
            chunkTotal: currentChunks.length,
          };
          emit();
          continue;
        }
      }
      state = {
        ...state,
        active: false,
        playing: false,
        chunkIndex: 0,
      };
      emit();
      return;
    }

    const text = currentChunks[state.chunkIndex];
    try {
      await speakChunk(text, state.rate);
    } catch (err) {
      if (token !== sessionToken) return;
      state = {
        ...state,
        playing: false,
        error:
          err instanceof Error
            ? err.message
            : "Không thể phát giọng nói trên thiết bị này.",
      };
      emit();
      return;
    }
    if (token !== sessionToken || !state.playing) return;
    state = { ...state, chunkIndex: state.chunkIndex + 1 };
    emit();
  }
}

export async function playQuestionAudio(
  questionNum: number,
  mode: AudioSourceMode = state.mode,
) {
  sessionToken++;
  const token = sessionToken;
  await stopTts();
  currentChunks = buildQuestionScript(questionNum, mode);
  state = {
    ...state,
    active: true,
    playing: true,
    questionNum,
    mode,
    chunkIndex: 0,
    chunkTotal: currentChunks.length,
    error: "",
  };
  emit();
  void runLoop(token);
}

export async function togglePauseAudio() {
  if (!state.active) {
    await playQuestionAudio(state.questionNum, state.mode);
    return;
  }
  if (state.playing) {
    sessionToken++;
    await stopTts();
    state = { ...state, playing: false };
    emit();
  } else {
    sessionToken++;
    const token = sessionToken;
    state = { ...state, playing: true, error: "" };
    emit();
    void runLoop(token);
  }
}

export async function stopAudio() {
  sessionToken++;
  clearSleep();
  await stopTts();
  state = {
    ...state,
    active: false,
    playing: false,
    chunkIndex: 0,
    chunkTotal: 0,
    sleepMinutes: 0,
    sleepUntil: 0,
    error: "",
  };
  emit();
}

export async function setAudioRate(rate: AudioRate) {
  const wasPlaying = state.active && state.playing;
  state = { ...state, rate };
  emit();
  if (wasPlaying) {
    sessionToken++;
    const token = sessionToken;
    await stopTts();
    void runLoop(token);
  }
}

export function setAudioAutoNext(autoNext: boolean) {
  state = { ...state, autoNext };
  emit();
}

export function setAudioSleepTimer(minutes: SleepTimerMinutes) {
  clearSleep();
  if (minutes === 0) {
    state = { ...state, sleepMinutes: 0, sleepUntil: 0 };
    emit();
    return;
  }
  const sleepUntil = Date.now() + minutes * 60000;
  state = { ...state, sleepMinutes: minutes, sleepUntil };
  sleepTimeout = setTimeout(() => {
    void stopAudio();
  }, minutes * 60000);
  emit();
}

export async function skipAudioQuestion(delta: -1 | 1) {
  const idx = ids.indexOf(state.questionNum);
  const nextIdx = (idx + delta + ids.length) % ids.length;
  await playQuestionAudio(ids[nextIdx], state.mode);
}

export function formatSleepRemaining(sleepUntil: number, now = Date.now()): string {
  if (!sleepUntil) return "";
  const sec = Math.max(0, Math.ceil((sleepUntil - now) / 1000));
  return pad(Math.floor(sec / 60)) + ":" + pad(sec % 60);
}
