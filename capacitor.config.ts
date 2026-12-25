import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "vn.hust.history",
  appName: "HUST History",
  webDir: "dist",
  android: {
    backgroundColor: "#faf9f6",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#991c2a",
      androidScaleType: "CENTER_INSIDE",
      splashFullScreen: false,
      splashImmersive: false,
    },
    LocalNotifications: {
      iconColor: "#991c2a",
    },
  },
};

export default config;
