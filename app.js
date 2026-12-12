"use strict";

const regionsEl = document.getElementById("regions");
const cardsEl = document.getElementById("cards");
const statusEl = document.getElementById("status");
const mapEl = document.getElementById("map");
const mapNoteEl = document.getElementById("map-note");

// 장소가 아직 없는 지역도 지도를 맞춰 보여 주기 위한 기본 위치 [위도, 경도, 확대]
const FALLBACK_VIEW = {
  제주도: [33.38, 126.55, 9],
};
const KOREA_VIEW = [36.2, 127.8, 7];

let data = { regions: [], places: [] };
let selectedRegion = null; // null 이면 전체
let map = null;
let markerLayer = null;
const markersByName = new Map();
const cardsByName = new Map();

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", isError);
}

/* ---------- 지도 ---------- */

function initMap() {
  if (typeof L === "undefined") {
    mapEl.textContent = "지도를 불러오지 못했어요. 인터넷 연결을 확인해 주세요. 카드는 그대로 볼 수 있어요.";
    mapEl.style.padding = "16px";
    return;
  }
  map = L.map(mapEl, { scrollWheelZoom: false }).setView(KOREA_VIEW.slice(0, 2), KOREA_VIEW[2]);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> 기여자',
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
}

function pinIcon() {
  return L.divIcon({
    className: "",
    html: '<div class="pin"></div>',
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -22],
  });
}

function popupContent(place) {
  const box = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = place.name;
  const kind = document.createElement("div");
  kind.textContent = place.kind;
  box.append(name, kind);
  return box;
}

function renderMarkers(places, regionName) {
  markersByName.clear();
  if (!map) return;
  markerLayer.clearLayers();

  const points = [];
  places.forEach((p) => {
    if (typeof p.lat !== "number" || typeof p.lng !== "number") return;
    const marker = L.marker([p.lat, p.lng], { icon: pinIcon(), title: p.name, keyboard: true });
    marker.bindPopup(popupContent(p));
    marker.on("click", () => setActive(p.name, { fromMap: true }));
    marker.addTo(markerLayer);
    markersByName.set(p.name, marker);
    points.push([p.lat, p.lng]);
  });

  if (points.length > 1) {
    map.fitBounds(points, { padding: [40, 40], maxZoom: 13 });
  } else if (points.length === 1) {
    map.setView(points[0], 13);
  } else {
    const v = FALLBACK_VIEW[regionName] || KOREA_VIEW;
    map.setView([v[0], v[1]], v[2]);
  }
  mapNoteEl.textContent = points.length === 0 && regionName ? `${regionName}의 핀은 장소가 추가되면 표시돼요.` : "";
}

/* ---------- 카드 ---------- */

function setActive(name, { fromMap = false } = {}) {
  cardsByName.forEach((li, n) => li.classList.toggle("active", n === name));
  markersByName.forEach((marker, n) => {
    const pin = marker.getElement() && marker.getElement().querySelector(".pin");
    if (pin) pin.classList.toggle("active", n === name);
  });

  const marker = markersByName.get(name);
  if (fromMap) {
    const card = cardsByName.get(name);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else if (marker && map) {
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 13), { duration: 0.6 });
    marker.openPopup();
  }
}

function createCard(place) {
  const li = document.createElement("li");
  li.className = "card";

  const title = document.createElement("h3");
  title.textContent = place.name;
  if (selectedRegion === null) {
    const region = document.createElement("span");
    region.className = "region";
    region.textContent = place.region;
    title.appendChild(region);
  }

  const kind = document.createElement("span");
  kind.className = "kind";
  kind.textContent = place.kind;

  const desc = document.createElement("p");
  desc.textContent = place.desc;

  const links = document.createElement("div");
  links.className = "card-links";

  if (map && markersByName.has(place.name)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "show-map";
    btn.textContent = "지도에서 보기";
    btn.addEventListener("click", () => setActive(place.name));
    links.appendChild(btn);
  }

  if (/^https?:\/\//.test(place.source)) {
    const link = document.createElement("a");
    link.href = place.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "출처 보기";
    link.setAttribute("aria-label", `${place.name} 출처 보기 (새 탭)`);
    links.appendChild(link);
  }

  li.append(title, kind, desc, links);
  return li;
}

/* ---------- 지역 선택 ---------- */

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

function showPlaces(regionName) {
  selectedRegion = regionName;
  regionsEl.querySelectorAll(".chip").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.textContent === regionName));
  });

  const places = regionName === null ? data.places : data.places.filter((p) => p.region === regionName);

  renderMarkers(places, regionName); // 카드의 '지도에서 보기' 버튼 여부가 핀에 달려 있어 먼저 만든다
  cardsByName.clear();
  const cards = places.map((p) => {
    const li = createCard(p);
    cardsByName.set(p.name, li);
    return li;
  });
  cardsEl.replaceChildren(...cards);

  if (regionName === null) {
    setStatus("지역을 고르면 그 지역 장소만 보여요. 지금은 전체 " + places.length + "곳이에요.");
  } else if (places.length === 0) {
    setStatus(`${regionName}의 장소는 아직 준비 중이에요.`);
  } else {
    setStatus(`${regionName}에서 갈 만한 곳 ${places.length}곳`);
  }
}

function selectRegion(name) {
  showPlaces(name);
}

async function init() {
  initMap();
  try {
    const res = await fetch("data/places.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
    renderRegions();
    showPlaces(null);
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
