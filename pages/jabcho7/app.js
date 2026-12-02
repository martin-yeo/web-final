/* 페이지: 내 주변 영화관(pages/nearthearter/index.html)   만든 사람: 이름(GitHub 아이디)
   맡은 기능: 플러스원 페이지(쓰는 API: Geoapify Places, Geocoding / 키 이름: GEOAPIFY_KEY)
   수업 밖 문법: geolocation, Leaflet 지도 라이브러리(그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 있음 / 내 사이트 README.md의 생성형 AI 사용 내역에 */

// 출처: Leaflet 문서(leafletjs.com) L.map, L.tileLayer, L.layerGroup
const map = L.map("map").setView([37.5665, 126.978], 11);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors"
}).addTo(map);
const markers = L.layerGroup().addTo(map);

// findNearby : 위도, 경도 ⇒ 가까운 영화관을 불러와 지도와 목록에 넣기
async function findNearby(lat, lon) {
  const result = document.getElementById("result");
  const key = getKey("GEOAPIFY_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 GEOAPIFY_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "주변 영화관을 찾는 중입니다.");
  try {
    // 1. 주소 조립: 반경 5000m 안의 영화관 10곳(경도, 위도 순서)
    const url = "https://api.geoapify.com/v2/places?categories=entertainment.cinema" +
      "&filter=circle:" + lon + "," + lat + ",5000" +
      "&bias=proximity:" + lon + "," + lat +
      "&limit=10&lang=ko&apiKey=" + key;
    // 2. 불러오기
    const data = await fetchJSON(url);
    markers.clearLayers();
    map.setView([lat, lon], 14);
    L.circleMarker([lat, lon]).addTo(markers);
    // 3. 응답 경로: data.features(영화관 목록), 각 항목의 properties와 geometry
    if (data.features.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "5km 안에 영화관이 없습니다.");
      return;
    }
    // 4. 화면에 넣기
    setState(result, "done", "");
    let html = "<ul>";
    for (const f of data.features) {
      const p = f.properties;
      const name = p.name || "이름 없음";
      const address = p.address_line2 || p.formatted || "";
      let distance = "";
      if (p.distance !== undefined) {
        distance = " (" + Math.round(p.distance) + "m)";
      }
      const point = f.geometry.coordinates;
      L.marker([point[1], point[0]]).addTo(markers).bindPopup(escapeHTML(name));
      html += "<li><b>" + escapeHTML(name) + "</b>" + distance + "<br>" + escapeHTML(address) + "</li>";
    }
    html += "</ul>";
    result.innerHTML = html;
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

// searchPlace : 지역 이름 ⇒ 좌표를 찾은 뒤 그 주변 영화관 찾기
async function searchPlace(text) {
  const result = document.getElementById("result");
  const key = getKey("GEOAPIFY_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 GEOAPIFY_KEY가 없습니다");
    return;
  }
  if (text === "") {
    result.innerHTML = "";
    setState(result, "error", "지역 이름을 입력해 주세요.");
    return;
  }
  setState(result, "loading", "지역을 찾는 중입니다.");
  try {
    const url = "https://api.geoapify.com/v1/geocode/search?text=" + encodeURIComponent(text) +
      "&limit=1&lang=ko&apiKey=" + key;
    const data = await fetchJSON(url);
    if (data.features.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "그 지역을 찾지 못했습니다.");
      return;
    }
    const point = data.features[0].geometry.coordinates;
    findNearby(point[1], point[0]);
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

document.getElementById("locBtn").addEventListener("click", () => {
  const result = document.getElementById("result");
  setState(result, "loading", "내 위치를 확인하는 중입니다.");
  // 출처: MDN Geolocation.getCurrentPosition()
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      findNearby(pos.coords.latitude, pos.coords.longitude);
    },
    (err) => {
      setState(result, "error", "내 위치를 가져오지 못했습니다(" + err.message + ")");
    }
  );
});

document.getElementById("searchBtn").addEventListener("click", () => {
  searchPlace(document.getElementById("place").value.trim());
});

document.getElementById("place").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  searchPlace(e.target.value.trim());
});

setState(document.getElementById("result"), "empty", "'내 위치로 찾기'를 누르거나 지역을 검색해 보세요.");
