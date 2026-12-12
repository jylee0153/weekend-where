// data/places.json 자동 검사 (Node 18+, 외부 패키지 없음)
// 사용법: node scripts/check-data.js [json 경로]
const fs = require("fs");

const file = process.argv[2] || "data/places.json";
const errors = [];
const fail = (msg) => errors.push(msg);

async function main() {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8").replace(/^﻿/, "")); // BOM 무시
  } catch (e) {
    console.error(`✕ ${file} 을(를) 읽을 수 없어요: ${e.message}`);
    process.exit(1);
  }

  if (!Array.isArray(data.regions) || data.regions.length === 0) fail("regions 가 비어 있거나 배열이 아니에요.");
  if (!Array.isArray(data.places)) fail("places 가 배열이 아니에요.");
  const regions = Array.isArray(data.regions) ? data.regions : [];
  const places = Array.isArray(data.places) ? data.places : [];

  const allThemes = (Array.isArray(data.themeGroups) ? data.themeGroups : []).flatMap((g) => g.themes || []);
  const imageChecks = [];
  places.forEach((p, i) => {
    const label = `places[${i}] ${p && p.name ? "(" + p.name + ")" : ""}`.trim();
    for (const key of ["region", "name", "desc"]) {
      if (typeof p[key] !== "string" || p[key].trim() === "") fail(`${label}: ${key} 가 없거나 비어 있어요.`);
    }
    if (typeof p.desc === "string" && [...p.desc].length > 30) {
      fail(`${label}: desc 는 30자 이하여야 해요. (지금 ${[...p.desc].length}자)`);
    }
    if (typeof p.region === "string" && !regions.includes(p.region)) {
      fail(`${label}: region "${p.region}" 이(가) regions 목록에 없어요.`);
    }
    // 좌표(교통 소요시간 계산용)가 있으면 우리나라 안에 있는 숫자인지
    if ("lat" in p || "lng" in p) {
      const ok = typeof p.lat === "number" && typeof p.lng === "number" &&
        p.lat >= 33 && p.lat <= 38.7 && p.lng >= 124.5 && p.lng <= 131;
      if (!ok) fail(`${label}: lat·lng 는 우리나라 안의 숫자여야 해요. (지금 ${p.lat}, ${p.lng})`);
    }
    // 테마가 있으면 themeGroups 에 정의된 이름만
    if ("themes" in p) {
      if (!Array.isArray(p.themes)) fail(`${label}: themes 는 목록이어야 해요.`);
      else p.themes.forEach((t) => { if (!allThemes.includes(t)) fail(`${label}: themes 에 없는 테마 "${t}" 가 있어요.`); });
    }
    if ("indoor" in p && typeof p.indoor !== "boolean") {
      fail(`${label}: indoor 는 true 나 false 여야 해요. (지금 값: ${JSON.stringify(p.indoor)})`);
    }
    if ("image" in p) {
      if (typeof p.image !== "string" || p.image.trim() === "") {
        fail(`${label}: image 가 비어 있어요.`);
      } else if (/^https?:\/\//.test(p.image)) {
        imageChecks.push({ label, url: p.image });
      } else if (!fs.existsSync(p.image)) {
        fail(`${label}: image 파일이 없어요: ${p.image}`);
      }
    }
  });

  // 장소가 하나도 없는 지역이 없는지
  for (const r of regions) {
    if (!places.some((p) => p.region === r)) fail(`지역 "${r}" 에 장소가 하나도 없어요.`);
  }

  // 이미지 주소가 실제로 이미지로 열리는지 확인
  // 서버가 너무 빠르다고 막지(429) 않도록 5개씩 나눠서, 막히면 잠시 기다렸다 다시 시도
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function checkImage({ label, url }) {
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const res = await fetch(url, {
          redirect: "follow",
          headers: { "User-Agent": "weekend-where-data-check/1.0 (GitHub Actions)" },
          signal: AbortSignal.timeout(20000),
        });
        if (res.status === 429 || res.status >= 500) { await sleep(2000 * (attempt + 1)); continue; }
        const type = res.headers.get("content-type") || "";
        if (!res.ok) return fail(`${label}: image 주소가 열리지 않아요 (HTTP ${res.status}): ${url}`);
        if (!type.startsWith("image/")) return fail(`${label}: image 주소가 이미지가 아니에요 (${type || "형식 없음"}): ${url}`);
        return;
      } catch (e) {
        if (attempt === 3) return fail(`${label}: image 주소를 열 수 없어요 (${e.message}): ${url}`);
        await sleep(1500);
      }
    }
    fail(`${label}: image 주소가 계속 응답하지 않아요 (잠시 뒤 다시 시도): ${url}`);
  }
  for (let i = 0; i < imageChecks.length; i += 5) {
    await Promise.all(imageChecks.slice(i, i + 5).map(checkImage));
  }

  if (errors.length) {
    console.error(`✕ 검사 실패 — 문제 ${errors.length}건`);
    errors.forEach((m) => console.error("  - " + m));
    process.exit(1);
  }
  console.log(`✓ 검사 통과 — 지역 ${regions.length}개, 장소 ${places.length}곳, 이미지 주소 ${imageChecks.length}개 확인`);
}

main();
