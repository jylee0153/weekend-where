"use strict";

const regionsEl = document.getElementById("regions");
const searchEl = document.getElementById("search");
const resetEl = document.getElementById("reset");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");

let data = { regions: [], places: [] };

// 지금 고른 조건: 지역 하나 + 검색어 (겹쳐서 적용돼요)
const filter = { region: null, q: "" };

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", isError);
}

function makeChip(label, pressed, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "chip";
  btn.textContent = label;
  btn.setAttribute("aria-pressed", String(pressed));
  btn.addEventListener("click", onClick);
  return btn;
}

// 지역 버튼 만들기 (이미 고른 버튼을 다시 누르면 해제)
function renderFilters() {
  regionsEl.replaceChildren(
    ...data.regions.map((name) =>
      makeChip(name, filter.region === name, () => {
        filter.region = filter.region === name ? null : name;
        update();
      })
    )
  );

}

// 오른쪽 이미지: 실제 사진(image)이 있으면 사진, 없거나 안 열리면 움직이는 그림으로 대신
function createMedia(place) {
  if (!/^https:\/\//.test(place.image || "")) return createArt(place.kind);

  const box = document.createElement("div");
  box.className = "photo";
  const img = document.createElement("img");
  img.src = place.image;
  img.alt = `${place.name} 사진`;
  img.loading = "lazy";
  img.decoding = "async";
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => box.replaceWith(createArt(place.kind)));
  box.appendChild(img);
  return box;
}

// 장소 카드 하나 만들기 (textContent만 써서 데이터가 코드로 해석되지 않게 함)
function createCard(place) {
  const li = document.createElement("li");
  li.className = "card";

  const title = document.createElement("h3");
  title.textContent = place.name;

  const meta = document.createElement("div");
  meta.className = "meta";
  const region = document.createElement("span");
  region.className = "region";
  region.textContent = place.region;
  const kind = document.createElement("span");
  kind.className = "kind";
  kind.textContent = place.kind;
  meta.append(region, kind);

  const desc = document.createElement("p");
  desc.textContent = place.desc;

  // 왼쪽: 글자 / 오른쪽: 그 장소의 사진
  const body = document.createElement("div");
  body.className = "card-body";
  body.append(title, meta, desc);

  li.append(body, createMedia(place));

  if (/^https?:\/\//.test(place.source)) {
    const link = document.createElement("a");
    link.href = place.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "출처 보기";
    link.setAttribute("aria-label", `${place.name} 출처 보기 (새 탭)`);
    body.appendChild(link);
  }
  return li;
}

function matches(place) {
  if (filter.region && place.region !== filter.region) return false;
  if (filter.q) {
    const hay = [place.name, place.region, place.kind, place.desc]
      .join(" ")
      .toLowerCase();
    // 띄어쓰기로 나눈 낱말이 모두 들어 있어야 해요
    if (!filter.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function update() {
  filter.q = searchEl.value.trim().toLowerCase();
  const anyFilter = filter.region || filter.q;
  renderFilters();
  resetEl.hidden = !anyFilter;

  if (!anyFilter) {
    cardsEl.replaceChildren();
    setStatus("지역을 고르거나, 검색해 보세요.");
    return;
  }

  const places = data.places.filter(matches);
  cardsEl.replaceChildren(...places.map(createCard));

  const parts = [filter.region].filter(Boolean);
  if (filter.q) parts.push(`‘${searchEl.value.trim()}’`);
  const label = parts.join(" · ");

  if (places.length === 0) {
    setStatus(`${label} 조건에 맞는 곳이 아직 없어요. 조건을 하나 줄여 보세요.`);
  } else {
    setStatus(`${label} — 갈 만한 곳 ${places.length}곳`);
  }
}

async function init() {
  try {
    const res = await fetch("data/places.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    renderFilters();
    setStatus("지역을 고르거나, 검색해 보세요.");
  } catch (err) {
    console.error(err);
    const fromFile = location.protocol === "file:";
    setStatus(
      fromFile
        ? "파일을 바로 열면 데이터를 읽을 수 없어요. 미리보기 서버로 열어 주세요."
        : "장소 데이터를 불러오지 못했어요. data/places.json 을 확인해 주세요.",
      true
    );
  }
}

searchEl.addEventListener("input", update);
resetEl.addEventListener("click", () => {
  filter.region = null;
  searchEl.value = "";
  update();
});

init();
