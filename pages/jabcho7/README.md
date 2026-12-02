# 내 주변 영화관
- 한 줄 소개 : 내 위치나 지역 이름으로 가까운 영화관을 지도와 목록으로 보여 줍니다
- 만든 사람 : github07

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| Places API | Geoapify | https://api.geoapify.com/v2/places?categories=entertainment.cinema&filter=circle:경도,위도,5000&limit=10&lang=ko&apiKey=KEY | GEOAPIFY_KEY | myprojects.geoapify.com, 가입 후 발급 |
| Geocoding API | Geoapify | https://api.geoapify.com/v1/geocode/search?text=지역이름&limit=1&lang=ko&apiKey=KEY | GEOAPIFY_KEY | 위와 같음 |
| 지도 타일(키 없음) | OpenStreetMap | https://tile.openstreetmap.org/{z}/{x}/{y}.png | 필요 없음 | - |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "jabcho7", name: "근처 영화관 조회" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- 영화관 위치와 주소 검색: Geoapify(geoapify.com), OpenStreetMap 데이터 기반
- 지도: OpenStreetMap contributors(ODbL), 지도 라이브러리 Leaflet(leafletjs.com)
