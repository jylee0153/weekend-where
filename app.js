"use strict";

const regionsEl = document.getElementById("regions");
const themeGroupsEl = document.getElementById("theme-groups");
const searchEl = document.getElementById("search");
const resetEl = document.getElementById("reset");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");
const locateEl = document.getElementById("locate");
const originSelectEl = document.getElementById("origin-select");
const originNoteEl = document.getElementById("origin-note");

let data = { regions: [], places: [], themeGroups: [] };

// 지금 고른 조건: 지역 하나 + 그룹마다 테마 하나 + 검색어 (모두 겹쳐서 적용돼요)
const filter = { region: null, themes: {}, q: "" };

// 출발지: { name, pos:[위도,경도] }. 화면에만 잠깐 두고 저장하거나 서버로 보내지 않아요.
let origin = null;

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

// 지역·테마 버튼 만들기 (이미 고른 버튼을 다시 누르면 해제)
function renderFilters() {
  regionsEl.replaceChildren(
    ...data.regions.map((name) =>
      makeChip(name, filter.region === name, () => {
        filter.region = filter.region === name ? null : name;
        update();
      })
    )
  );

  themeGroupsEl.replaceChildren(
    ...(data.themeGroups || []).map((group, gi) => {
      const wrap = document.createElement("div");
      wrap.className = "theme-group";
      const title = document.createElement("h2");
      title.className = "section-title";
      title.textContent = group.title;
      const chips = document.createElement("div");
      chips.className = "chips";
      chips.setAttribute("role", "group");
      chips.setAttribute("aria-label", group.title);
      group.themes.forEach((t) =>
        chips.appendChild(
          makeChip(t, filter.themes[gi] === t, () => {
            if (filter.themes[gi] === t) delete filter.themes[gi];
            else filter.themes[gi] = t;
            update();
          })
        )
      );
      wrap.append(title, chips);
      return wrap;
    })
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

const hasPos = (p) => typeof p.lat === "number" && typeof p.lng === "number";

// 출발지가 있으면 교통수단별 대략 소요시간 상자
function createTrip(place) {
  const to = [place.lat, place.lng];
  const trip = estimateTrip(origin.pos, to);

  const box = document.createElement("div");
  box.className = "trip";

  const head = document.createElement("p");
  head.className = "trip-head";
  head.textContent = `${origin.name}에서 직선 약 ${trip.km}km`;
  box.appendChild(head);

  const list = document.createElement("ul");
  list.className = "trip-list";
  trip.modes.forEach((m) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${m.icon} ${m.label}`;
    const time = document.createElement("strong");
    time.textContent = `약 ${m.text}`;
    li.append(label, time);
    list.appendChild(li);
  });
  box.appendChild(list);

  const note = document.createElement("p");
  note.className = "trip-note";
  note.textContent = trip.note;
  box.appendChild(note);

  // 정확한 시간은 길찾기 앱으로 (누르면 새 탭에서 카카오맵이 열려요)
  const links = document.createElement("div");
  links.className = "trip-links";
  [["car", "자동차 길찾기"], ["traffic", "대중교통 길찾기"]].forEach(([mode, text]) => {
    const a = document.createElement("a");
    a.href = routeUrl(mode, origin.name, origin.pos, place.name, to);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = text;
    a.setAttribute("aria-label", `${place.name} ${text} (카카오맵, 새 탭)`);
    links.appendChild(a);
  });
  box.appendChild(links);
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

  if (origin && hasPos(place)) body.appendChild(createTrip(place));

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
  const themes = place.themes || [];
  for (const t of Object.values(filter.themes)) {
    if (!themes.includes(t)) return false;
  }
  if (filter.q) {
    const hay = [place.name, place.region, place.kind, place.desc, ...themes].join(" ").toLowerCase();
    // 띄어쓰기로 나눈 낱말이 모두 들어 있어야 해요
    if (!filter.q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

function update() {
  filter.q = searchEl.value.trim().toLowerCase();
  const anyFilter = filter.region || Object.keys(filter.themes).length || filter.q;
  renderFilters();
  resetEl.hidden = !anyFilter;

  if (!anyFilter) {
    cardsEl.replaceChildren();
    setStatus("지역이나 테마를 고르거나, 검색해 보세요.");
    return;
  }

  const places = data.places.filter(matches);
  // 출발지가 있으면 가까운 곳부터 보여 줘요
  if (origin) {
    const d = (p) => (hasPos(p) ? distanceKm(origin.pos, [p.lat, p.lng]) : Infinity);
    places.sort((a, b) => d(a) - d(b));
  }
  cardsEl.replaceChildren(...places.map(createCard));

  const parts = [filter.region, ...Object.values(filter.themes)].filter(Boolean);
  if (filter.q) parts.push(`‘${searchEl.value.trim()}’`);
  const label = parts.join(" · ");

  if (places.length === 0) {
    setStatus(`${label} 조건에 맞는 곳이 아직 없어요. 조건을 하나 줄여 보세요.`);
  } else {
    setStatus(`${label} — 갈 만한 곳 ${places.length}곳${origin ? " (가까운 순)" : ""}`);
  }
}

// ---- 출발지 ----
function setOrigin(name, pos, note) {
  origin = { name, pos };
  originNoteEl.textContent = note;
  update();
}

function clearOrigin() {
  origin = null;
  originSelectEl.value = "";
  originNoteEl.textContent = "";
  update();
}

locateEl.addEventListener("click", () => {
  if (!navigator.geolocation) {
    originNoteEl.textContent = "이 브라우저는 위치를 지원하지 않아요. 아래에서 출발 지역을 골라 주세요.";
    return;
  }
  originNoteEl.textContent = "위치를 확인하는 중이에요…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      originSelectEl.value = "";
      setOrigin(
        "내 위치",
        [pos.coords.latitude, pos.coords.longitude],
        "내 위치 기준이에요. 위치는 이 화면에서만 쓰고 저장하거나 보내지 않아요."
      );
    },
    () => {
      originNoteEl.textContent = "위치를 가져오지 못했어요(허용하지 않았거나 신호가 없어요). 아래에서 출발 지역을 골라 주세요.";
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
  );
});

originSelectEl.addEventListener("change", () => {
  const name = originSelectEl.value;
  if (!name) return clearOrigin();
  setOrigin(name, ORIGINS[name], `${name} 중심 기준이에요.`);
});

async function init() {
  try {
    const res = await fetch("data/places.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    originSelectEl.append(
      ...Object.keys(ORIGINS).map((n) => Object.assign(document.createElement("option"), { value: n, textContent: n }))
    );
    renderFilters();
    setStatus("지역이나 테마를 고르거나, 검색해 보세요.");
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
  filter.themes = {};
  searchEl.value = "";
  update();
});

init();
