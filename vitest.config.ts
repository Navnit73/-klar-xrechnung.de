// Keeps Vitest from loading vite.config.ts (vinext + Cloudflare plugins are for the Worker build only).
import { defineConfig } from "vitest/config";

export default defineConfig({});
