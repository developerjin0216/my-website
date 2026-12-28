// 이미지 경로 검증 — 빌드 산출물(.next/server/app)의 HTML 에서 <img>·srcset 을 모아
// 로컬 이미지가 public/ 안에 실제로 있는지 확인합니다. 404 이미지 0건이 목표.
//
//   npm run build && node scripts/image-audit.mjs
//
// 종료 코드: 없는 파일을 가리키는 이미지가 있으면 1.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = ".next/server/app";
const PUBLIC = "public";

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const used = new Map(); // public 경로 → 그 이미지를 쓰는 화면들
for (const f of walk(ROOT)) {
  const rel = "/" + relative(ROOT, f).replace(/\\/g, "/").replace(/\.html$/, "");
  if (rel.startsWith("/_")) continue;
  const page = rel === "/index" ? "/" : rel;
  const html = readFileSync(f, "utf8");

  const add = (src, fromNextImage) => {
    if (!src) return;
    let path = src;
    if (fromNextImage || src.includes("/_next/image")) {
      try {
        const u = new URL(src, "http://x");
        path = u.searchParams.get("url") || src;
      } catch {
        /* ignore */
      }
    }
    if (!path.startsWith("/")) return; // 외부 URL·데이터 URL 제외
    if (path.startsWith("/_next/static/")) return; // 해시된 빌드 산출물
    path = path.split("?")[0];
    if (!used.has(path)) used.set(path, new Set());
    used.get(path).add(page);
  };

  for (const m of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) add(m[1], false);
  for (const m of html.matchAll(/<img\b[^>]*\bsrcset="([^"]+)"/g)) {
    for (const part of m[1].split(",")) add(part.trim().split(/\s+/)[0], false);
  }
  // next/image 최적화 URL (인코딩된 url 파라미터)
  for (const m of html.matchAll(/_next\/image\?url=([^&"]+)[^"]*/g)) {
    try {
      add(decodeURIComponent(m[1]), false);
    } catch {
      /* ignore */
    }
  }
}

console.log(`로컬 이미지 경로 ${used.size}개 (사용 화면 기준)\n`);

let missing = 0;
const rows = [...used.entries()].sort((a, b) => a[0].localeCompare(b[0]));
for (const [path, pages] of rows) {
  const ok = existsSync(join(PUBLIC, path));
  if (!ok) missing++;
  console.log(
    `${ok ? "✓" : "✗"} ${path}  (${pages.size}개 화면${pages.size <= 3 ? ": " + [...pages].join(", ") : ""})`
  );
}

const editorial = rows.filter(([p]) => p.startsWith("/images/editorial/"));
console.log(`\n에디토리얼 일러스트 ${editorial.length}개 사용 중`);
if (missing) console.log(`\n✗ 없는 이미지 ${missing}개`);
else console.log("\n✓ 없는 이미지 0개");
process.exit(missing ? 1 : 0);
