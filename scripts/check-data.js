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

  const imageChecks = [];
  places.forEach((p, i) => {
    const label = `places[${i}] ${p && p.name ? "(" + p.name + ")" : ""}`.trim();
    for (const key of ["region", "name", "desc"]) {
      if (typeof p[key] !== "string" || p[key].trim() === "") fail(`${label}: ${key} 가 없거나 비어 있어요.`);
    }
    if (typeof p.region === "string" && !regions.includes(p.region)) {
      fail(`${label}: region "${p.region}" 이(가) regions 목록에 없어요.`);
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

  // 이미지 주소가 실제로 이미지로 열리는지 확인
  for (const { label, url } of imageChecks) {
    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
      const type = res.headers.get("content-type") || "";
      if (!res.ok) fail(`${label}: image 주소가 열리지 않아요 (HTTP ${res.status}): ${url}`);
      else if (!type.startsWith("image/")) fail(`${label}: image 주소가 이미지가 아니에요 (${type || "형식 없음"}): ${url}`);
    } catch (e) {
      fail(`${label}: image 주소를 열 수 없어요 (${e.message}): ${url}`);
    }
  }

  if (errors.length) {
    console.error(`✕ 검사 실패 — 문제 ${errors.length}건`);
    errors.forEach((m) => console.error("  - " + m));
    process.exit(1);
  }
  console.log(`✓ 검사 통과 — 지역 ${regions.length}개, 장소 ${places.length}곳, 이미지 주소 ${imageChecks.length}개 확인`);
}

main();
