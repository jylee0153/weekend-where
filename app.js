"use strict";

const regionsEl = document.getElementById("regions");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");

let data = { regions: [], places: [] };

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", isError);
}

// 지역 선택 버튼 만들기
function renderRegions() {
  regionsEl.replaceChildren();
  data.regions.forEach((name) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = name;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => selectRegion(name));
    regionsEl.appendChild(btn);
  });
}

// 장소 카드 하나 만들기 (textContent만 써서 데이터가 코드로 해석되지 않게 함)
function createCard(place) {
  const li = document.createElement("li");
  li.className = "card";

  const title = document.createElement("h3");
  title.textContent = place.name;

  const kind = document.createElement("span");
  kind.className = "kind";
  kind.textContent = place.kind;

  const desc = document.createElement("p");
  desc.textContent = place.desc;

  li.append(title, kind, desc);

  if (/^https?:\/\//.test(place.source)) {
    const link = document.createElement("a");
    link.href = place.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "출처 보기";
    link.setAttribute("aria-label", `${place.name} 출처 보기 (새 탭)`);
    li.appendChild(link);
  }
  return li;
}

function selectRegion(name) {
  regionsEl.querySelectorAll(".chip").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.textContent === name));
  });

  const places = data.places.filter((p) => p.region === name);
  cardsEl.replaceChildren(...places.map(createCard));

  if (places.length === 0) {
    setStatus(`${name}의 장소는 아직 준비 중이에요.`);
  } else {
    setStatus(`${name}에서 갈 만한 곳 ${places.length}곳`);
  }
}

async function init() {
  try {
    const res = await fetch("data/places.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    renderRegions();
    setStatus("위에서 지역을 고르면 갈 만한 곳이 나와요.");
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

init();
