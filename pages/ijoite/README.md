# 오늘의 우주 사진관 (APOD)
- 한 줄 소개 : SF 영화를 본 뒤 실제 우주의 모습을 날짜별로 찾아보거나 랜덤으로 감상할 수 있는 우주 사진 갤러리
- 만든 사람 : ijoite

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| APOD (Astronomy Picture of the Day) | NASA | `https://api.nasa.gov/planetary/apod?api_key=KEY&count=5` | `NASA_KEY` | https://api.nasa.gov/ 2026년 12월 1일 오후9시 10분 |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>`{ id: "ijoite", name: "오늘의 우주 사진관" },`
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- NASA Open APIs (APOD, https://api.nasa.gov/)