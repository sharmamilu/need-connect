/**
 * Logo Sync Utility Script
 *
 * Usage:
 *   npm run sync-logo
 *
 * Whenever you place a new master logo at `assets/images/logo.png`,
 * this script automatically synchronizes it to all required platform assets:
 * - icon.png
 * - splash-icon.png
 * - android-icon-foreground.png
 * - favicon.png
 */

const fs = require("fs");
const path = require("path");

const imagesDir = path.join(__dirname, "..", "assets", "images");
const masterLogo = path.join(imagesDir, "logo.png");

const targetFiles = [
  "icon.png",
  "splash-icon.png",
  "android-icon-foreground.png",
  "favicon.png",
];

if (!fs.existsSync(masterLogo)) {
  console.error(`❌ Master logo file not found at: ${masterLogo}`);
  console.log("👉 Please place your new logo at: assets/images/logo.png");
  process.exit(1);
}

console.log("🔄 Synchronizing logo assets from assets/images/logo.png...");

try {
  for (const file of targetFiles) {
    const dest = path.join(imagesDir, file);
    fs.copyFileSync(masterLogo, dest);
    console.log(`  ✓ Updated: assets/images/${file}`);
  }
  console.log("\n✅ All app logos and icons are now synchronized successfully!");
} catch (error) {
  console.error("❌ Failed to synchronize logo files:", error.message);
  process.exit(1);
}
