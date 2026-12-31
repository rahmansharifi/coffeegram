#!/usr/bin/env node
"use strict";
/**
 * Checks the documentation, with no dependencies:
 *
 *   1. every relative link points to a file that exists, and every #anchor to a heading that exists
 *   2. every ```js block is valid JavaScript, every ```json block is valid JSON (// comment lines allowed), and ```ts blocks parse when TypeScript is installed
 *   3. the English and Farsi guides have the same pages, and each pair has the same headings, code blocks and links
 *   4. no page contains a leftover TODO or FIXME
 *
 *   node scripts/check-docs.js
 *
 * Exit code 0 when everything is fine, 1 otherwise. Warnings never fail the run.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const LANGS = ["en", "fa"];
let failures = 0, warnings = 0;
const fail = (file, msg) => { failures++; console.log(`FAIL  ${path.relative(ROOT, file)}: ${msg}`); };
const warn = (file, msg) => { warnings++; console.log(`warn  ${path.relative(ROOT, file)}: ${msg}`); };

let ts = null;
try { ts = require(process.env.TYPESCRIPT_PATH || require.resolve("typescript", { paths: [ROOT] })); } catch { /* optional */ }

// ------------------------------------------------------------------ reading the markdown
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
  const full = path.join(dir, d.name);
  if (d.name === "node_modules" || d.name === ".git") return [];
  return d.isDirectory() ? walk(full) : [full];
});
const md_files = walk(ROOT).filter((f) => f.endsWith(".md"));

/** The headings, the code blocks and the links of a markdown file (links and headings outside code). */
function parse(file) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const headings = [], blocks = [], prose = [];
  let fence = null;
  lines.forEach((line, i) => {
    const m = /^(`{3,})\s*([\w-]*)/.exec(line);
    if (fence) {
      if (m && m[1].length >= fence.ticks && !m[2] && line.trim() === m[1]) { blocks.push({ lang: fence.lang, code: fence.lines.join("\n"), line: fence.start }); fence = null; }
      else fence.lines.push(line);
      return;
    }
    if (m) { fence = { ticks: m[1].length, lang: m[2], lines: [], start: i + 1 }; return; }
    const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (h) headings.push({ level: h[1].length, text: h[2], line: i + 1 });
    prose.push({ text: line, line: i + 1 });
  });
  if (fence) fail(file, `a code block that starts at line ${fence.start} is never closed`);
  const links = [];
  for (const { text, line } of prose) {
    const no_code = text.replace(/`[^`]*`/g, "");
    for (const l of no_code.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) links.push({ target: l[1], line });
  }
  return { headings, blocks, links };
}

/** GitHub's anchor for a heading. */
const slug = (text) => text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "").replace(/\s/g, "-");
function anchors_of(parsed) {
  const seen = new Map(), out = new Map();
  for (const h of parsed.headings) {
    const base = slug(h.text), n = seen.get(base) || 0;
    seen.set(base, n + 1);
    out.set(n ? `${base}-${n}` : base, h.text);
  }
  return out;
}

const parsed = new Map(md_files.map((f) => [f, parse(f)]));

// ------------------------------------------------------------------ 1. links and anchors
for (const [file, p] of parsed) {
  for (const { target, line } of p.links) {
    if (/^(https?:|mailto:|tel:)/.test(target)) continue;
    const [rel, anchor] = target.split("#");
    const dest = rel ? path.resolve(path.dirname(file), decodeURI(rel)) : file;
    if (!fs.existsSync(dest)) { fail(file, `line ${line}: the link "${target}" points to a file that does not exist`); continue; }
    if (anchor && dest.endsWith(".md")) {
      const dest_parsed = parsed.get(dest);
      const anchors = dest_parsed ? anchors_of(dest_parsed) : new Map();
      if (!anchors.has(anchor)) fail(file, `line ${line}: the link "${target}" points to a heading that does not exist`);
      else if (/[\u200c\u200d\u200e\u200f]/.test(anchors.get(anchor))) warn(file, `line ${line}: "${target}" points to a heading with invisible characters; GitHub may build another anchor`);
    }
  }
}

// ------------------------------------------------------------------ 2. code blocks
for (const [file, p] of parsed) {
  for (const b of p.blocks) {
    const where = `the ${b.lang} block at line ${b.line}`;
    if (b.lang === "js" || b.lang === "javascript") {
      try { new vm.Script(`(async () => {\n${b.code}\n})`, { filename: file }); } catch (e) { fail(file, `${where} is not valid JavaScript: ${e.message}`); }
    } else if (b.lang === "json") {
      try { JSON.parse(b.code.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")); } catch (e) { fail(file, `${where} is not valid JSON: ${e.message}`); }
    } else if (b.lang === "ts" && ts) {
      const r = ts.transpileModule(b.code, { reportDiagnostics: true, compilerOptions: { target: "ES2022", module: "ESNext" }, fileName: "block.ts" });
      for (const d of r.diagnostics) fail(file, `${where} does not parse: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`);
    }
  }
  if (/\b(TODO|FIXME)\b/.test(fs.readFileSync(file, "utf8"))) fail(file, "contains a TODO or FIXME");
}

// ------------------------------------------------------------------ 3. English and Farsi in parity
const dir_of = (lang) => path.join(ROOT, "docs", lang);
const pages_of = (lang) => md_files.filter((f) => f.startsWith(dir_of(lang) + path.sep)).map((f) => path.relative(dir_of(lang), f)).sort();
const [en_pages, fa_pages] = LANGS.map(pages_of);
for (const page of en_pages) if (!fa_pages.includes(page)) fail(path.join(dir_of("fa"), page), "this page exists in English but not in Farsi");
for (const page of fa_pages) if (!en_pages.includes(page)) fail(path.join(dir_of("en"), page), "this page exists in Farsi but not in English");

// the pages a page links to; a link to the page itself (with or without an anchor) counts as the same thing
const files_linked = (p, file) => p.links.filter((l) => !/^(https?:|mailto:)/.test(l.target)).map((l) => {
  const rel = l.target.split("#")[0];
  const dest = rel ? path.resolve(path.dirname(file), rel) : file;
  return dest === file ? "#self" : path.basename(dest).replace(/\.fa\.md$/, ".md");   // README.fa.md is the Farsi README.md
}).sort();
for (const page of en_pages.filter((x) => fa_pages.includes(x))) {
  const en = parsed.get(path.join(dir_of("en"), page)), fa = parsed.get(path.join(dir_of("fa"), page));
  const fa_file = path.join(dir_of("fa"), page);
  const levels = (p) => p.headings.map((h) => h.level).join("");
  if (levels(en) !== levels(fa)) fail(fa_file, `its headings differ in structure from the English page (${en.headings.length} in English, ${fa.headings.length} in Farsi, or a different order of levels)`);
  const langs = (p) => p.blocks.map((b) => b.lang).join(",");
  if (langs(en) !== langs(fa)) fail(fa_file, `its code blocks differ from the English page (English: ${en.blocks.length} [${langs(en)}], Farsi: ${fa.blocks.length} [${langs(fa)}])`);
  const same_links = JSON.stringify(files_linked(en, path.join(dir_of("en"), page))) === JSON.stringify(files_linked(fa, fa_file));
  if (!same_links) warn(fa_file, "it links to other pages than the English page does");
}
// English guide pages and examples that mention a file must name it identically in both languages: checked by the links above.

console.log(`\n${md_files.length} markdown files, ${[...parsed.values()].reduce((n, p) => n + p.blocks.length, 0)} code blocks, ${en_pages.length} English and ${fa_pages.length} Farsi pages.`);
console.log(failures ? `FAILED: ${failures} problem${failures === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"}` : `OK: no problems, ${warnings} warning${warnings === 1 ? "" : "s"}`);
process.exitCode = failures ? 1 : 0;
