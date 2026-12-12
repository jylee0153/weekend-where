"use strict";

// 출발 지역(직접 고르기용) 대표 좌표 [위도, 경도]
const ORIGINS = {
  서울: [37.5665, 126.978], 경기: [37.2636, 127.0286], 인천: [37.4563, 126.7052],
  강원: [37.8813, 127.7298], 충북: [36.6357, 127.4913], 충남: [36.6588, 126.6728],
  세종: [36.48, 127.289], 대전: [36.3504, 127.3845], 전북: [35.8203, 127.1088],
  광주: [35.1595, 126.8526], 전남: [34.8118, 126.3922], 대구: [35.8714, 128.6014],
  경북: [36.576, 128.5056], 울산: [35.5384, 129.3114], 부산: [35.1796, 129.0756],
  경남: [35.2383, 128.6924], 제주도: [33.4996, 126.5312],
};

// 두 지점 사이 직선거리(km)
function distanceKm(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const isJeju = (p) => p[0] < 33.8 && p[1] > 126 && p[1] < 127.1;

function formatMinutes(min) {
  const m = Math.max(5, Math.round(min / 5) * 5); // 5분 단위
  const h = Math.floor(m / 60), r = m % 60;
  if (!h) return `${m}분`;
  return r ? `${h}시간 ${r}분` : `${h}시간`;
}

// 교통수단별 '대략' 소요시간. 실시간 시간표가 아니라 거리로 계산한 추정치예요.
//  - 자가용: 도로는 직선의 1.3배, 평균 속도는 거리별로(시내 35 / 중거리 65 / 장거리 85 km/h)
//  - 기차: 직선의 1.15배를 평균 180km/h + 역 이동·대기 60분 (80km 이상일 때만)
//  - 버스: 도로 거리를 55km/h(100km 미만) 또는 80km/h + 터미널 이동·대기 30분 (30km 이상)
//  - 가까우면(30km 미만) 시내 대중교통: 20km/h + 15분
//  - 바다 건너(제주↔육지): 비행기 1시간 + 공항 이동·대기 2시간 30분
function estimateTrip(from, to) {
  const d = distanceKm(from, to);
  const base = { km: Math.round(d), modes: [] };

  if (isJeju(from) !== isJeju(to)) {
    base.modes.push({ icon: "✈️", label: "비행기", text: formatMinutes(210) });
    base.note = "바다를 건너야 해서 비행기가 기본이에요 (공항 이동·대기 포함).";
    return base;
  }

  const road = d * 1.3;
  const carSpeed = road < 30 ? 35 : road < 100 ? 65 : 85;
  base.modes.push({ icon: "🚗", label: "자가용", text: formatMinutes((road / carSpeed) * 60) });

  if (d < 30) {
    base.modes.push({ icon: "🚌", label: "대중교통", text: formatMinutes((road / 20) * 60 + 15) });
  } else {
    if (d >= 80) base.modes.push({ icon: "🚆", label: "기차", text: formatMinutes(((d * 1.15) / 180) * 60 + 60) });
    const busSpeed = road < 100 ? 55 : 80;
    base.modes.push({ icon: "🚌", label: "버스", text: formatMinutes((road / busSpeed) * 60 + 30) });
  }
  base.note = "거리로 계산한 대략의 시간이에요. 길 막힘·역/터미널 위치에 따라 달라요.";
  return base;
}

// 카카오맵 길찾기 주소 (눌렀을 때만 출발·도착 좌표가 카카오맵으로 전달돼요)
function routeUrl(mode, fromName, from, toName, to) {
  const part = (n, p) => `${encodeURIComponent(n)},${p[0]},${p[1]}`;
  return `https://map.kakao.com/link/by/${mode}/${part(fromName, from)}/${part(toName, to)}`;
}
