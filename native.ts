import { App as CapApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { KeepAwake } from "@capacitor-community/keep-awake";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import {
  REMINDER_NOTIFICATION_ID,
  THEME_COLORS,
  TTS_MAX_CHUNK_LEN,
  type ThemeMode,
} from "./config.ts";
import { pad } from "./core.ts";

export const isNative = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.light);
}

export async function hapticTap() {
  try {
    if (isNative()) {
      await Haptics.impact({ style: ImpactStyle.Light });
      return;
    }
    navigator.vibrate?.(12);
  } catch {}
}

export async function hapticSuccess() {
  try {
    if (isNative()) {
      await Haptics.notification({ type: NotificationType.Success });
      return;
    }
    navigator.vibrate?.([18, 30, 24]);
  } catch {}
}

export async function hapticWarn() {
  try {
    if (isNative()) {
      await Haptics.notification({ type: NotificationType.Warning });
      return;
    }
    navigator.vibrate?.([35, 30, 35]);
  } catch {}
}

export async function hapticAlert() {
  try {
    if (isNative()) {
      await Haptics.vibrate({ duration: 450 });
      return;
    }
    navigator.vibrate?.([180, 90, 180, 90, 260]);
  } catch {}
}

export function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
    setTimeout(() => void ctx.close().catch(() => {}), 900);
  } catch {}
}

let webWakeLock: { release?: () => Promise<void> } | null = null;

export async function setKeepAwake(on: boolean) {
  try {
    if (isNative()) {
      if (on) await KeepAwake.keepAwake();
      else await KeepAwake.allowSleep();
      return;
    }
    const navAny = navigator as unknown as {
      wakeLock?: {
        request: (t: "screen") => Promise<{ release: () => Promise<void> }>;
      };
    };
    if (on && navAny.wakeLock) {
      webWakeLock = await navAny.wakeLock.request("screen");
    } else if (!on && webWakeLock?.release) {
      await webWakeLock.release();
      webWakeLock = null;
    }
  } catch {}
}

export function splitSpeechChunks(
  text: string,
  maxLen = TTS_MAX_CHUNK_LEN,
): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const sentences = normalized.split(/(?<=[.!?;:…])\s+/);
  const chunks: string[] = [];
  let buf = "";

  const pushPart = (part: string) => {
    const cleanPart = part.trim();
    if (cleanPart) chunks.push(cleanPart);
  };

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      if (!buf) {
        buf = sentence;
      } else if (buf.length + 1 + sentence.length <= maxLen) {
        buf += " " + sentence;
      } else {
        pushPart(buf);
        buf = sentence;
      }
      continue;
    }
    if (buf) {
      pushPart(buf);
      buf = "";
    }
    const words = sentence.split(" ");
    let longBuf = "";
    for (const w of words) {
      if (!longBuf) longBuf = w;
      else if (longBuf.length + 1 + w.length <= maxLen) longBuf += " " + w;
      else {
        pushPart(longBuf);
        longBuf = w;
      }
    }
    if (longBuf) pushPart(longBuf);
  }
  if (buf) pushPart(buf);
  return chunks;
}

export async function speakChunk(text: string, rate: number): Promise<void> {
  if (isNative()) {
    await TextToSpeech.speak({
      text,
      lang: "vi-VN",
      rate,
      pitch: 1.0,
      volume: 1.0,
      category: "ambient",
    });
    return;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    await new Promise<void>((resolve, reject) => {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "vi-VN";
        utter.rate = rate;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      } catch (e) {
        reject(e);
      }
    });
    return;
  }
  throw new Error("Thiết bị không hỗ trợ đọc giọng nói (TTS).");
}

export async function stopTts(): Promise<void> {
  try {
    if (isNative()) {
      await TextToSpeech.stop();
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}

export async function syncDailyReminder(
  enabled: boolean,
  hour: number,
  minute: number,
): Promise<{ ok: boolean; message: string }> {
  const timeText = pad(hour) + ":" + pad(minute);
  if (!isNative()) {
    return {
      ok: true,
      message: enabled
        ? `Đã lưu nhắc ôn lúc ${timeText} (thông báo đẩy sẽ kích hoạt trên app Android).`
        : "Đã tắt nhắc ôn hàng ngày.",
    };
  }
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: REMINDER_NOTIFICATION_ID }],
    });
  } catch {}

  if (!enabled) {
    return { ok: true, message: "Đã tắt thông báo nhắc ôn hàng ngày." };
  }

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== "granted") {
        return {
          ok: false,
          message:
            "Chưa được cấp quyền Thông báo. Hãy bật quyền Thông báo cho HUST History trong Cài đặt Android.",
        };
      }
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_NOTIFICATION_ID,
          title: "Đến giờ ôn nhanh HUST History",
          body: "Dành 5 phút ôn lại thẻ ghi nhớ và Sổ sai hôm nay để giữ vững Streak!",
          schedule: {
            on: { hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return {
      ok: true,
      message: `Đã đặt nhắc ôn hàng ngày lúc ${timeText}.`,
    };
  } catch {
    return {
      ok: false,
      message: "Không thể lên lịch thông báo trên thiết bị này.",
    };
  }
}

export function registerAppLifecycle(handlers: {
  onBackground: () => void;
  onBack: () => void;
}) {
  const cleanups: Array<() => void> = [];

  const onVis = () => {
    if (document.visibilityState === "hidden") handlers.onBackground();
  };
  const onPageHide = () => handlers.onBackground();
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("beforeunload", onPageHide);
  cleanups.push(() => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", onPageHide);
    window.removeEventListener("beforeunload", onPageHide);
  });

  if (isNative()) {
    const statePromise = CapApp.addListener("appStateChange", ({ isActive }) => {
      if (!isActive) handlers.onBackground();
    });
    const backPromise = CapApp.addListener("backButton", () => {
      handlers.onBack();
    });
    cleanups.push(() => {
      void statePromise.then((h) => h.remove()).catch(() => {});
      void backPromise.then((h) => h.remove()).catch(() => {});
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

export function exitAndroidApp() {
  if (isNative()) {
    void CapApp.exitApp().catch(() => {});
  }
}
