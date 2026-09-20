/**
 * Centralized Branding Configuration
 * 
 * To change the app's logo in the future:
 * Simply replace `assets/images/logo.png` (or `assets/images/icon.png`).
 * All components importing from here will update automatically.
 */

export const AppAssets = {
  logo: require("../assets/images/logo.png"),
  icon: require("../assets/images/icon.png"),
  splash: require("../assets/images/splash-icon.png"),
  androidForeground: require("../assets/images/android-icon-foreground.png"),
  favicon: require("../assets/images/favicon.png"),
};

export const APP_BRAND = {
  name: "Need Connect",
  tagline: "Connecting Needs, People & Solutions",
  version: "1.0.0",
  websiteUrl: "https://needconnect.in",
  supportEmail: "support@needconnect.in",
  assets: AppAssets,
};

export default APP_BRAND;
