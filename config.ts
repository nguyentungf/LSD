export const APP_ID = "vn.hust.history";
export const APP_NAME = "HUST History";
export const STORAGE_KEY = "hust-history-v1";

export const SAVE_DEBOUNCE_MS = 400;
export const SWIPE_THRESHOLD_PX = 78;
export const QUICK_REVIEW_MIN = 5;
export const QUICK_REVIEW_MAX = 10;
export const WORD_BANK_DISTRACTORS = 4;
export const DEFAULT_EXAM_MINUTES = 60;

export const TTS_RATES = [1, 1.25, 1.5] as const;
export const SLEEP_TIMERS_MIN = [0, 15, 30] as const;
export const TTS_MAX_CHUNK_LEN = 260;

export const REMINDER_NOTIFICATION_ID = 202605;
export const BACK_EXIT_WINDOW_MS = 2000;

export const THEMES = ["light", "sepia", "dark"] as const;
export type ThemeMode = (typeof THEMES)[number];

export const THEME_LABELS: Record<ThemeMode, string> = {
  light: "Sáng",
  sepia: "Vàng dịu",
  dark: "Tối",
};

export const THEME_COLORS: Record<ThemeMode, string> = {
  light: "#991c2a",
  sepia: "#8b3a2b",
  dark: "#171415",
};
