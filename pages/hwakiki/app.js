/* 페이지: 플러스원(pages/hwakiki/index.html)   만든 사람: 황규영(hwakiki)
   맡은 기능: 국립어린이청소년도서관 사서추천도서 API(API_LIB_052) 불러오기 */
console.log("hwakiki app.js 로드됨");

function setResultStatus(resultEl, state, message) {
  if (typeof setState === "function") {
    try {
      setState(resultEl, state, message);
      return;
    } catch (e) {
      console.warn("setState 호출 중 경고, 직접 렌더로 대체:", e);
    }
  }
  resultEl.dataset.state = state;
  resultEl.textContent = message || "";
}

function escapeText(str) {
  if (typeof escapeHTML === "function") {
    return escapeHTML(str);
  }
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readApiKey(keyName) {
  if (typeof getKey === "function") {
    const k = getKey(keyName);
    if (k) return k;
  }
  if (typeof KEYS === "object" && KEYS && KEYS[keyName]) {
    return KEYS[keyName];
  }
  return "";
}

function parseBookItemsFromData(data) {
  if (!data) return [];

  const jsonCandidate =
    data?.response?.body?.items?.item ??
    data?.body?.items?.item ??
    data?.items?.item ??
    data?.items;

  if (Array.isArray(jsonCandidate)) return jsonCandidate;
  if (jsonCandidate && typeof jsonCandidate === "object") return [jsonCandidate];

  if (typeof data === "string") {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(data, "application/xml");
    const itemNodes = Array.from(xmlDoc.querySelectorAll("item"));

    return itemNodes.map((node) => {
      const getText = (tagName) => {
        const el = node.querySelector(tagName);
        return el ? el.textContent.trim() : "";
      };

      return {
        TITLE: getText("TITLE"),
        AUTHOR: getText("AUTHOR"),
        ISSUED_DATE: getText("ISSUED_DATE"),
        DESCRIPTION: getText("DESCRIPTION"),
        SUB_DESCRIPTION: getText("SUB_DESCRIPTION"),
        IMAGE_OBJECT: getText("IMAGE_OBJECT"),
        ISBN: getText("ISBN"),
        URL: getText("URL"),
      };
    });
  }

  return [];
}

async function fetchBookResponse(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    console.log("API 요청 시작:", url);
    const res = await fetch(url, { signal: controller.signal });
    console.log("API 응답 상태:", res.status, res.headers.get("content-type"));

    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (_) {
      return text;
    }
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("응답 시간 초과(" + timeoutMs / 1000 + "초)");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function getSearchKeywordFromTitle(rawTitle) {
  if (!rawTitle) return "";
  return rawTitle.split(":")[0].trim();
}

function buildNlcySearchUrl(rawTitle) {
  const keyword = getSearchKeywordFromTitle(rawTitle);
  if (!keyword) return "";
  return (
    "https://www.nlcy.go.kr/NLCY/contents/C61000000000.do?kwd=" +
    encodeURIComponent(keyword) +
    "#!"
  );
}

async function loadPlusOne() {
  const result = document.getElementById("result");
  if (!result) {
    console.error("#result 요소를 찾지 못했습니다.");
    return;
  }

  const key = readApiKey("DATA_GO_KR_KEY");
  if (!key) {
    setResultStatus(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다.");
    return;
  }

  setResultStatus(result, "loading", "사서추천도서를 불러오는 중입니다.");

  try {
    const url =
      "https://api.kcisa.kr/openapi/API_LIB_052/request?serviceKey=" +
      encodeURIComponent(key) +
      "&numOfRows=12&pageNo=1";

    const rawData = await fetchBookResponse(url);
    console.log("사서추천도서 응답:", rawData);

    const list = parseBookItemsFromData(rawData);
    console.log("파싱된 도서 수:", list.length);

    if (list.length === 0) {
      setResultStatus(result, "empty", "표시할 사서추천도서가 없습니다.");
      return;
    }

    setResultStatus(result, "done", "");
    result.innerHTML = list
      .map((item) => {
        const rawTitle = item.TITLE || "제목 없음";
        const shortTitle = getSearchKeywordFromTitle(rawTitle);
        const title = escapeText(rawTitle);
        const author = escapeText(item.AUTHOR || "");
        const issuedDate = escapeText(item.ISSUED_DATE || "");
        const desc = escapeText(item.DESCRIPTION || item.SUB_DESCRIPTION || "");
        const isbn = escapeText(item.ISBN || "");
        const imgUrl =
          item.IMAGE_OBJECT && /^https?:\/\//i.test(item.IMAGE_OBJECT.trim())
            ? escapeText(item.IMAGE_OBJECT.trim())
            : "";
        const searchUrl = buildNlcySearchUrl(rawTitle);
        const linkUrl = searchUrl ? escapeText(searchUrl) : "";

        const meta = [author, issuedDate, isbn ? `ISBN ${isbn}` : ""]
          .filter(Boolean)
          .join(" · ");

        return `
          <article class="plus-item">
            ${
              imgUrl
                ? `<img src="${imgUrl}" alt="${title}" class="plus-thumb" loading="lazy">`
                : ""
            }
            <div class="plus-body">
              <h3>${title}</h3>
              ${meta ? `<p class="plus-meta">${meta}</p>` : ""}
              ${
                desc
                  ? `<p class="plus-desc">${desc}</p>`
                  : `<p class="plus-desc">도서 소개 정보가 제공되지 않았습니다. 제목(${escapeText(shortTitle)})이나 ISBN으로 도서관에서 검색해 보세요.</p>`
              }
              ${
                linkUrl
                  ? `<p><a href="${linkUrl}" target="_blank" rel="noopener noreferrer">도서관에서 검색하기</a></p>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  } catch (err) {
    console.error("사서추천도서 로드 실패:", err);
    setResultStatus(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

loadPlusOne();