/* 페이지: 플러스원(pages/ijoite/index.html)   만든 사람: 박희성(ijoite)
   맡은 기능: 플러스원 페이지(쓰는 API: NASA APOD, 키 이름: NASA_KEY)
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: 내 사이트 README.md의 생성형 AI 사용 내역 참고 */

// stripHTML : HTML 태그를 제거하고 순수한 글자만 추출
function stripHTML(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

// renderApod : 우주 사진 배열을 결과 칸에 카드로 표시
function renderApod(items) {
  const result = document.getElementById("result");

  if (!items || items.length === 0) {
    result.innerHTML = "";
    setState(result, "empty", "표시할 우주 사진이 없습니다.");
    return;
  }

  let html = "";

  for (const item of items) {
    let mediaHtml = "";

    // 새로운 NASA API에서는 hdurl이 실제 이미지 주소
    if (item.media_type === "image" && item.hdurl) {
      mediaHtml = `
        <img class="apod-media"
             src="${escapeHTML(item.hdurl)}"
             alt="${escapeHTML(item.alt || item.title || "우주 사진")}">
      `;
    } else if (item.media_type === "image") {
      mediaHtml = `
        <div class="apod-video">
          <a href="${escapeHTML(item.permalink || item.url)}"
             target="_blank" rel="noopener">
            사진 보러 가기 ↗
          </a>
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="apod-video">
          <a href="${escapeHTML(item.permalink || item.url)}"
             target="_blank" rel="noopener">
            영상 콘텐츠 보러 가기 ↗
          </a>
        </div>
      `;
    }

    html += `
      <article class="apod-card">
        ${mediaHtml}
        <div class="apod-body">
          <h2>${escapeHTML(item.title || "제목 없음")}</h2>
          <p class="apod-date">${escapeHTML(item.date || "날짜 정보 없음")}</p>
          <p class="apod-desc">${escapeHTML(stripHTML(item.explanation || "설명이 없습니다."))}</p>
        </div>
      </article>
    `;
  }

  result.innerHTML = html;
  setState(result, "done", "");
}


// loadApod : 날짜가 없으면 랜덤 5장, 날짜가 있으면 해당 날짜 1장

async function loadApod(dateStr) {
  const result = document.getElementById("result");
  const key = getKey("NASA_KEY");

  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 NASA_KEY가 없습니다.");
    return;
  }

  setState(result, "loading", "우주 사진을 불러오는 중입니다.");

  try {
    let url = "";

    if (dateStr) {
      // 날짜 조회: YYYY-MM-DD를 YYMMDD로 변환
      const nasaDate = dateStr.substring(2).replace(/-/g, "");

      url = "https://science.nasa.gov/wp-json/wp/v2/apod-basic/"
        + nasaDate
        + "?api_key=" + encodeURIComponent(key);

    } else {
      // 랜덤 조회: 최근 사진 25장 가져오기
      url = "https://science.nasa.gov/wp-json/wp/v2/apod-basic"
        + "?api_key=" + encodeURIComponent(key)
        + "&page=1&per_page=25";
    }

    const data = await fetchJSON(url);

    // API 응답을 배열 형태로 통일
    let items = Array.isArray(data) ? data : [data];

    if (!dateStr) {
      // 랜덤 조회일 때만 사진 순서 섞기
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }

      // 랜덤 사진은 5장만 표시
      items = items.slice(0, 5);
    }

    renderApod(items);

  } catch (err) {
    result.innerHTML = "";
    setState(result, "error",
      "우주 사진을 불러오지 못했습니다(" + err.message + ")");
  }
}


// 날짜 조회 버튼 클릭 이벤트
document.getElementById("loadDate").addEventListener("click", () => {
  const dateStr = document.getElementById("dateInput").value;

  if (dateStr === "") {
    loadApod("");
  } else {
    loadApod(dateStr);
  }
});


// 랜덤 5장 버튼 클릭 이벤트
document.getElementById("loadRandom").addEventListener("click", () => {
  document.getElementById("dateInput").value = "";
  loadApod("");
});


// 페이지를 처음 열었을 때 랜덤 우주 사진 5장 불러오기
loadApod("");
