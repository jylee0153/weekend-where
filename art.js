"use strict";

// 장소 종류(kind)별 그림. 모두 직접 그린 SVG라 인터넷 없이도 보여요.
// 클래스 a1·a6·a7·a9 는 지역 테마 색(style.css)을 따라가고, 나머지 색은 자연색이에요.
// 움직임은 style.css 의 a-drift(구름) · a-wave(파도) · a-bob(배) · a-sway(나무) 등이 맡아요.

const fillOf = (f) => (f.startsWith("#") ? `fill="${f}"` : `class="${f}"`);

const cloud = (x, y, s = 1, delay = 0) =>
  `<g class="a-drift" style="animation-delay:-${delay}s">` +
  `<ellipse cx="${x}" cy="${y}" rx="${14 * s}" ry="${6 * s}" fill="#fff" opacity=".92"/>` +
  `<ellipse cx="${x + 9 * s}" cy="${y - 4 * s}" rx="${9 * s}" ry="${6 * s}" fill="#fff" opacity=".92"/></g>`;

const sun = (x, y, r) => `<circle class="a-pulse" cx="${x}" cy="${y}" r="${r}" fill="#f2b84b"/>`;

const waves = (y, color, op = 1, delay = 0) =>
  `<path class="a-wave" style="animation-delay:-${delay}s" ` +
  `d="M-10 ${y} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V120 H-10 Z" ` +
  `fill="${color}" opacity="${op}"/>`;

const house = (x, y, w, h, f) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${fillOf(f)}/>` +
  `<rect x="${x - 1}" y="${y - 2}" width="${w + 2}" height="3" fill="#3b3f4a" opacity=".35"/>` +
  `<rect x="${x + 6}" y="${y + 5}" width="6" height="5" fill="#fff" opacity=".85"/>`;

const pine = (x, y, s = 1, delay = 0) =>
  `<g class="a-sway" style="animation-delay:-${delay}s">` +
  `<rect x="${x - 1.5 * s}" y="${y}" width="${3 * s}" height="${9 * s}" fill="#8a5a3b"/>` +
  `<polygon points="${x},${y - 18 * s} ${x - 9 * s},${y + 2 * s} ${x + 9 * s},${y + 2 * s}" fill="#3f8a3a"/></g>`;

// 장터 차양의 줄무늬
const awning = (() => {
  let s = "";
  for (let i = 0; i < 6; i++) {
    const x = 10 + i * (100 / 6);
    const f = i % 2 ? "#fff" : "a6";
    s += `<rect x="${x}" y="24" width="${100 / 6 + 0.5}" height="18" ${fillOf(f)}/>`;
    s += `<circle cx="${x + 100 / 12}" cy="42" r="${100 / 12}" ${fillOf(f)}/>`;
  }
  return s;
})();

// 박물관 기둥
const columns = [20, 38, 56, 74, 92]
  .map((x) => `<rect x="${x}" y="58" width="8" height="28" fill="#f6f0e2" stroke="#cfc8b8"/>`)
  .join("");

// 궁궐 기둥
const palacePillars = [26, 42, 58, 74, 90]
  .map((x) => `<rect x="${x}" y="58" width="5" height="26" fill="#b5493a"/>`)
  .join("");

const SCENES = {
  // 궁궐: 처마가 휘어 올라간 기와지붕
  palace:
    cloud(24, 22, 1, 0) + cloud(94, 14, 0.8, 3) +
    `<rect x="6" y="94" width="108" height="14" fill="#cfc8b8"/>` +
    `<rect x="18" y="84" width="84" height="12" fill="#e6dfce"/>` +
    `<rect x="24" y="58" width="72" height="26" fill="#f6f0e2"/>` +
    palacePillars +
    `<rect x="52" y="64" width="16" height="20" fill="#9a4b3c"/>` +
    `<path class="a7" d="M8 60 Q22 62 28 52 L92 52 Q98 62 112 60 L98 40 L22 40 Z"/>` +
    `<path class="a6" d="M30 40 Q40 40 44 30 L76 30 Q80 40 90 40 L78 18 L42 18 Z"/>` +
    `<rect class="a9" x="52" y="14" width="16" height="4" rx="2"/>`,

  // 박물관: 기둥과 삼각 지붕
  museum:
    cloud(96, 20, 0.8, 1) +
    `<polygon class="a6" points="16,50 60,22 104,50"/>` +
    `<circle cx="60" cy="40" r="5" fill="#f6f0e2"/>` +
    `<rect class="a7" x="16" y="50" width="88" height="8"/>` +
    columns +
    `<rect x="12" y="86" width="96" height="6" fill="#cfc8b8"/>` +
    `<rect x="8" y="92" width="104" height="8" fill="#b9b2a2"/>` +
    `<path class="a-blink" d="M26 14 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z" fill="#f2b84b"/>`,

  // 전망대: 언덕 위 송신탑, 깜박이는 불빛
  tower:
    cloud(26, 26, 1, 0) + cloud(94, 40, 0.7, 4) +
    `<path d="M0 108 Q60 78 120 108 V120 H0 Z" fill="#6dbb55"/>` +
    `<circle cx="22" cy="98" r="7" fill="#4a9a3f"/><circle cx="98" cy="98" r="7" fill="#4a9a3f"/>` +
    `<polygon points="56,40 64,40 67,96 53,96" fill="#8d97a8"/>` +
    `<rect class="a6" x="44" y="56" width="32" height="12" rx="6"/>` +
    `<rect class="a7" x="49" y="48" width="22" height="9" rx="4"/>` +
    `<rect x="59" y="14" width="2" height="34" fill="#8d97a8"/>` +
    `<circle class="a-blink" cx="60" cy="12" r="3" fill="#d8503f"/>`,

  // 공원: 강변 나무와 벤치, 흐르는 강
  park:
    cloud(30, 22, 1, 0) + sun(98, 26, 9) +
    `<rect x="0" y="66" width="120" height="22" fill="#8fd16f"/>` +
    `<rect x="0" y="88" width="120" height="32" fill="#4c9be0"/>` +
    waves(96, "#8fc6f0", 0.7, 0) + waves(108, "#8fc6f0", 0.5, 2) +
    `<rect x="30" y="48" width="6" height="22" fill="#8a5a3b"/>` +
    `<circle class="a-sway" cx="33" cy="40" r="15" fill="#4a9a3f"/>` +
    `<rect x="84" y="52" width="5" height="18" fill="#8a5a3b"/>` +
    `<circle class="a-sway" style="animation-delay:-1.5s" cx="87" cy="45" r="12" fill="#5fae4c"/>` +
    `<rect x="52" y="62" width="18" height="3" fill="#8a5a3b"/>` +
    `<rect x="54" y="65" width="2" height="5" fill="#8a5a3b"/><rect x="66" y="65" width="2" height="5" fill="#8a5a3b"/>`,

  // 해변: 파라솔과 파도
  beach:
    sun(94, 26, 10) + cloud(30, 24, 0.9, 0) +
    `<rect x="0" y="58" width="120" height="34" fill="#4c9be0"/>` +
    waves(66, "#8fc6f0", 0.8, 0) + waves(78, "#8fc6f0", 0.6, 2) +
    `<path d="M0 90 Q60 80 120 92 V120 H0 Z" fill="#f1dcaa"/>` +
    `<rect x="49" y="70" width="2.5" height="34" fill="#8a5a3b"/>` +
    `<path class="a6" d="M30 74 Q50 50 70 74 Z"/>` +
    `<path d="M50 62 L41 74 M50 62 L59 74" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>` +
    `<rect x="72" y="98" width="22" height="8" rx="2" transform="rotate(-8 83 102)" fill="#fff"/>`,

  // 해안절경: 바다 위 절벽, 소나무, 등대
  cliff:
    sun(96, 24, 9) + cloud(62, 22, 0.9, 2) +
    `<rect x="0" y="62" width="120" height="58" fill="#4c9be0"/>` +
    waves(72, "#8fc6f0", 0.8, 0) + waves(90, "#8fc6f0", 0.6, 2) +
    `<polygon points="0,120 0,48 22,40 44,50 58,74 74,120" fill="#8c8577"/>` +
    `<polygon points="44,50 58,74 74,120 52,120 40,76" fill="#6f695c"/>` +
    `<path d="M0 48 L22 40 L44 50 L40 55 L22 47 L0 55 Z" fill="#6dbb55"/>` +
    pine(14, 32, 0.9, 0) +
    `<rect x="30" y="30" width="7" height="16" fill="#fff"/>` +
    `<rect x="29" y="26" width="9" height="5" fill="#d8503f"/>` +
    `<circle class="a-blink" cx="33.5" cy="23" r="2" fill="#f2b84b"/>`,

  // 마을: 산비탈을 따라 계단처럼 쌓인 알록달록한 집
  village:
    cloud(24, 18, 0.8, 0) + cloud(92, 12, 0.7, 3) +
    `<path d="M0 120 L0 70 Q40 30 120 50 V120 Z" fill="#c9dfb8"/>` +
    house(70, 46, 18, 14, "#f2b84b") + house(90, 50, 16, 14, "#e86b5a") +
    house(48, 58, 18, 14, "#5aa9e6") + house(68, 62, 18, 14, "a6") + house(88, 66, 18, 14, "#f2b84b") +
    house(24, 70, 18, 14, "#e86b5a") + house(44, 74, 18, 14, "#8fd16f") +
    house(64, 78, 18, 14, "#5aa9e6") + house(84, 82, 18, 14, "#f6f0e2") +
    house(6, 86, 18, 14, "#8fd16f") + house(26, 90, 18, 14, "#f2b84b") +
    house(46, 94, 18, 14, "a6") + house(66, 98, 18, 14, "#e86b5a") + house(86, 100, 18, 14, "#5aa9e6"),

  // 시장: 줄무늬 차양 아래 놓인 생선
  market:
    awning +
    `<rect x="12" y="42" width="4" height="52" fill="#8a5a3b"/><rect x="104" y="42" width="4" height="52" fill="#8a5a3b"/>` +
    `<rect x="8" y="74" width="104" height="22" rx="3" fill="#b88a5a"/>` +
    `<rect x="8" y="70" width="104" height="6" fill="#d1a674"/>` +
    `<g class="a-bob"><ellipse cx="34" cy="64" rx="11" ry="5" fill="#9ec5e8"/><polygon points="45,64 53,59 53,69" fill="#9ec5e8"/><circle cx="28" cy="63" r="1.3" fill="#2a2a2a"/></g>` +
    `<g class="a-bob" style="animation-delay:-1.2s"><ellipse cx="82" cy="64" rx="11" ry="5" fill="#f2a07a"/><polygon points="93,64 101,59 101,69" fill="#f2a07a"/><circle cx="76" cy="63" r="1.3" fill="#2a2a2a"/></g>` +
    `<g class="a-bob" style="animation-delay:-2s"><ellipse cx="58" cy="66" rx="7" ry="3.5" fill="#bcd7ee"/><polygon points="65,66 70,62 70,70" fill="#bcd7ee"/></g>`,

  // 고택: 기와집과 검은 대나무(오죽)
  hanok:
    cloud(96, 16, 0.8, 0) +
    `<rect x="0" y="100" width="120" height="20" fill="#8fd16f"/>` +
    `<rect x="16" y="88" width="76" height="12" fill="#cfc8b8"/>` +
    `<rect x="22" y="62" width="64" height="26" fill="#f6f0e2"/>` +
    `<rect x="26" y="66" width="12" height="20" fill="#d9b98a"/><rect x="58" y="66" width="12" height="20" fill="#d9b98a"/>` +
    [22, 38, 54, 70, 82].map((x) => `<rect x="${x}" y="62" width="4" height="26" fill="#9a4b3c"/>`).join("") +
    `<path d="M10 64 Q20 66 24 56 L84 56 Q88 66 98 64 L82 38 L26 38 Z" fill="#4b4f58"/>` +
    `<path d="M34 38 L30 56 M44 38 L42 56 M54 38 L54 56 M64 38 L66 56 M74 38 L78 56" stroke="#5f646f" stroke-width="1.5" fill="none"/>` +
    `<g class="a-sway"><rect x="103" y="30" width="3" height="72" fill="#2f3a33"/>` +
    `<path d="M104 42 q10 -4 14 4 q-8 2 -14 -4 M104 56 q-9 -4 -13 4 q8 2 13 -4" fill="#4a9a3f"/></g>` +
    `<g class="a-sway" style="animation-delay:-1.4s"><rect x="111" y="40" width="3" height="62" fill="#2f3a33"/>` +
    `<path d="M112 52 q-9 -4 -13 4 q8 2 13 -4" fill="#4a9a3f"/></g>`,

  // 카페거리: 김이 오르는 커피잔과 바다
  cafe:
    cloud(26, 20, 0.8, 0) +
    `<rect x="0" y="84" width="120" height="36" fill="#4c9be0"/>` +
    waves(92, "#8fc6f0", 0.7, 0) + waves(104, "#8fc6f0", 0.5, 2) +
    `<ellipse cx="60" cy="98" rx="34" ry="7" fill="#f6f0e2"/>` +
    `<path d="M86 68 Q104 68 98 82 Q94 90 82 88" fill="none" class="sa6" stroke-width="5"/>` +
    `<path class="a6" d="M34 62 H86 Q86 98 60 98 Q34 98 34 62 Z"/>` +
    `<ellipse cx="60" cy="62" rx="26" ry="6" fill="#4a2f22"/>` +
    [50, 60, 70].map((x, i) =>
      `<path class="a-steam sa7" style="animation-delay:-${i * 0.8}s" d="M${x} 54 q-5 -8 0 -14 q5 -6 0 -12" stroke-width="3" fill="none" stroke-linecap="round"/>`
    ).join(""),

  // 항구: 흔들리는 어선과 갈매기
  harbor:
    sun(26, 22, 9) +
    `<path class="a-drift" d="M80 26 q4 -5 8 0 q4 -5 8 0" stroke="#6b7280" stroke-width="2" fill="none"/>` +
    `<rect x="0" y="64" width="120" height="56" fill="#4c9be0"/>` +
    waves(74, "#8fc6f0", 0.7, 0) +
    `<g class="a-bob">` +
    `<path class="a6" d="M26 70 H94 L84 88 H36 Z"/>` +
    `<rect x="30" y="74" width="60" height="3" fill="#fff" opacity=".8"/>` +
    `<rect x="54" y="52" width="24" height="18" fill="#fff"/>` +
    `<rect x="58" y="56" width="6" height="6" fill="#8fc6f0"/><rect x="68" y="56" width="6" height="6" fill="#8fc6f0"/>` +
    `<rect class="a7" x="52" y="48" width="28" height="5"/>` +
    `<rect x="40" y="32" width="2.5" height="38" fill="#8a5a3b"/>` +
    `<polygon points="42.5,32 54,36 42.5,40" fill="#d8503f"/></g>` +
    waves(94, "#8fc6f0", 0.6, 2),

  // 산·오름
  mountain:
    sun(96, 22, 9) + cloud(30, 20, 0.9, 0) +
    `<polygon points="10,100 50,36 90,100" fill="#8aa0b8"/>` +
    `<polygon points="50,36 40,54 46,50 50,56 55,50 60,54" fill="#fff"/>` +
    `<polygon points="52,100 88,52 120,100" fill="#6f8a9f"/>` +
    `<polygon points="88,52 80,64 85,61 88,66 92,61 97,64" fill="#fff"/>` +
    `<rect x="0" y="96" width="120" height="24" fill="#6dbb55"/>` +
    pine(20, 90, 0.8, 0) + pine(34, 92, 0.7, 1) + pine(100, 90, 0.8, 2),

  // 폭포
  waterfall:
    cloud(94, 14, 0.7, 0) +
    `<rect x="10" y="10" width="100" height="72" rx="4" fill="#8c8577"/>` +
    `<rect x="52" y="10" width="16" height="66" fill="#cfe9fb"/>` +
    `<path class="a-fall" d="M56 10 V76 M60 10 V76 M64 10 V76" stroke="#fff" stroke-width="2" stroke-dasharray="8 10" fill="none"/>` +
    `<ellipse cx="60" cy="86" rx="38" ry="10" fill="#4c9be0"/>` +
    `<circle class="a-blink" cx="52" cy="80" r="3" fill="#fff"/><circle class="a-blink" style="animation-delay:-.7s" cx="68" cy="82" r="2.5" fill="#fff"/>` +
    pine(18, 100, 0.8, 0) + pine(102, 100, 0.8, 1.5),

  // 그림이 따로 없는 종류: 흔들리는 위치 핀
  generic:
    cloud(28, 20, 0.9, 0) + cloud(94, 30, 0.7, 3) +
    `<rect x="0" y="98" width="120" height="22" fill="#8fd16f"/>` +
    `<ellipse cx="60" cy="100" rx="20" ry="4" fill="#000" opacity=".12"/>` +
    `<g class="a-bob"><path class="a6" d="M60 92 C40 66 38 48 50 38 Q60 30 70 38 C82 48 80 66 60 92 Z"/>` +
    `<circle cx="60" cy="56" r="8" fill="#fff"/></g>`,
};

// 데이터의 kind 글자 → 그림 이름 (새 종류가 들어와도 비슷한 그림을 찾아요)
const ALIAS = {
  궁궐: "palace", 궁: "palace", 고궁: "palace",
  박물관: "museum", 미술관: "museum",
  전망대: "tower", 타워: "tower",
  공원: "park",
  해변: "beach", 해수욕장: "beach", 바다: "beach",
  해안절경: "cliff", 절벽: "cliff",
  마을: "village", 벽화마을: "village",
  시장: "market",
  고택: "hanok", 한옥: "hanok",
  카페거리: "cafe", 카페: "cafe",
  항구: "harbor", 포구: "harbor",
  산: "mountain", 오름: "mountain",
  폭포: "waterfall",
  사찰: "palace", 성곽: "palace", 산성: "palace", 유적: "palace",
  수목원: "park", 정원: "park", 호수: "park", 습지: "park", 강변: "park",
  섬: "beach", 경승: "cliff", 동굴: "cliff",
  민속촌: "village", 거리: "village",
};

function createArt(kind) {
  // Object.hasOwn 은 오래된 아이폰(iOS 15.3 이하)에서 안 돼서 예전 방식으로 확인해요
  const key = ALIAS[kind] || (Object.prototype.hasOwnProperty.call(SCENES, kind) ? kind : "generic");
  const box = document.createElement("div");
  box.className = "art";
  box.dataset.scene = key;
  box.setAttribute("aria-hidden", "true"); // 꾸밈 그림이라 화면 낭독기는 건너뛰어요(종류 글자가 이미 있음)
  box.innerHTML = `<svg viewBox="0 0 120 120" focusable="false">${SCENES[key]}</svg>`; // 위의 고정 문자열만 사용
  return box;
}
