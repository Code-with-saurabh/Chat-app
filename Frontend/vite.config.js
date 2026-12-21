import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));

/**
 * Keeps index.html clean:
 * source references /structured-data.json,
 * build inlines the JSON so Google always gets structured data.
 */
function inlineStructuredData() {
  return {
    name: "inline-structured-data",
    transformIndexHtml(html) {
      const jsonPath = resolve(rootDir, "src/seo/structured-data.json");
      const raw = readFileSync(jsonPath, "utf8");
      JSON.parse(raw);

      const inlineTag = `<script type="application/ld+json">${raw.trim()}</script>`;
      const externalTag =
        '<script type="application/ld+json" src="/structured-data.json"></script>';

      if (html.includes(externalTag)) {
        return html.replace(externalTag, inlineTag);
      }

      if (html.includes("</head>")) {
        return html.replace("</head>", `    ${inlineTag}\n  </head>`);
      }

      return html;
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), inlineStructuredData()],
});
