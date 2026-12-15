import { copyFile, mkdir, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";

const root = process.cwd();
const copies = [
  [
    "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
    "public/pdf.worker.min.mjs",
  ],
  [
    "node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf",
    "public/fonts/Inter-Regular.ttf",
  ],
  [
    "node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf",
    "public/fonts/Inter-Medium.ttf",
  ],
  [
    "node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf",
    "public/fonts/Inter-SemiBold.ttf",
  ],
  [
    "node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf",
    "public/fonts/Inter-Bold.ttf",
  ],
];

for (const [from, to] of copies) {
  const source = path.join(root, from);
  const target = path.join(root, to);
  try {
    await access(source, constants.R_OK);
  } catch {
    console.warn(`[prepare-assets] Quelle fehlt, übersprungen: ${from}`);
    continue;
  }
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(source, target);
  console.log(`[prepare-assets] ${to}`);
}
