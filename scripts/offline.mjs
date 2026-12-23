import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Include the lazy PDF and OCR chunks so every tool works after installation.
const chunks = readdirSync(".next/static/chunks", { recursive: true })
  .filter(name => /\.(js|css)$/.test(name))
  .map(name => "/_next/static/chunks/" + name.replaceAll("\\", "/"));
const urls = [
  "/", "/favicon.ico", "/summit.svg", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png",
  ...chunks,
  ...readdirSync("public/readers").map(name => "/readers/" + name),
];
const version = readFileSync(".next/BUILD_ID", "utf8").trim();
writeFileSync("public/sw.js",
  "const version = " + JSON.stringify(version) + ";\n" +
  "const urls = " + JSON.stringify(urls) + ";\n" +
  readFileSync("scripts/worker.js", "utf8")
);
