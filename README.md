# 명도 — Myeongdo

크루 **명도(@myeongdo_official)** 공식 홈페이지입니다. 2017년에 시작해 2027년에 10주년을 맞습니다.
Apple 제품 페이지의 구성(스크롤 연동 히어로 · 스티키 타임라인 · 가로 갤러리 · 피니시 선택)을 참고해
외부 라이브러리 없이 정적 파일만으로 만들었습니다.

- 배포 주소: <https://555555788888.github.io/myeongdo/>
- 인스타그램: <https://www.instagram.com/myeongdo_official>
- 리틀리: <https://litt.ly/myeongdo_official>

## 구성

```
index.html               페이지 전체 (모든 섹션 마크업)
css/style.css            디자인 토큰 · 레이아웃 · 반응형 · 스크롤 애니메이션
js/main.js               rAF 스크롤 엔진(히어로·연대기·숫자), 캐러셀, 필터, 로고 스위치, FAQ
data/myeongdo.json       사실 기록(이름·10주년·구성원·다음 일정). 페이지는 정적 마크업을 씁니다
assets/mark 는 index.html 안 SVG 심볼   공식 로고(ㅁ + ㄷ, 대각선 컷)
assets/favicon.svg       공식 로고 파비콘
assets/logo-10th.svg      10주년 기념 로고 (공식 로고의 획·대각선 깎임 그대로, 10은 금색) — 10년 연대기 섹션에만 따로 놓는 엠블럼
assets/apple-touch-icon.png
assets/og-image.png      공유 카드 (1200×630)
assets/brand/og-myeongdo-2026.png  링크 미리보기용 새 OG 이미지 (1200×630, og:image가 가리키는 파일)
assets/brand/            공모전 선정 공식 로고 원본 4종 (딥그린 가로/정사각, 블랙 가로, 화이트 정사각)
assets/archive/          인스타그램 게시물 사진 (아카이브 그리드용, 4:5 크롭)
assets/archive/10th-poster.jpg    2026-12-09 창립 10주년 기념 포스터 게시물(릴스 커버 원본에서 4:5 크롭)
assets/archive/winter-mt-info.jpg  2026 겨울엠티 일정 공개 게시물 (2026-12-09)
assets/archive/home-open.jpg       공식 홈페이지 오픈 게시물 (2026-12-09)
assets/band-mt.jpg       MT 밴드 이미지
.nojekyll                GitHub Pages Jekyll 처리 생략
```

## 섹션

1. **히어로** — 220vh 스티키 스테이지(모바일 200vh). `명도` → `COMING 2027 · 10 / TH ANNIVERSARY · 2017 — 2027` 두 장면이 `scrollY` 진행도에 맞춰 실시간으로 교차합니다(`requestAnimationFrame`).
   화면 하단 중앙에는 푸터 직전까지 은은한 `스크롤을 내려주세요 ↓` 안내가 고정으로 떠 있습니다(`#scrollHint`).
2. **후원 명예의 전당 (`#honor`)** — 히어로 바로 다음. 어두운 목재 벽면에 좌·우·상단 간접조명(골드 LED)을 두르고, 그 안에 브러시드 골드 명패 20개를 걸었습니다(명도 구성원 8 · 후원 5 · 제휴업체 5 · 팬 2 — `1호 팬 김의서`, `2호 팬 박지향`). 명패는 금속 질감·베벨·나사·호버 시 빛 반사, 스크롤 리빌(55ms 간격)이 들어갑니다. 데스크톱 5열(5·5·5·5 꽉 채움), 태블릿 3열, 모바일 2열(2×10).
3. **요약 · 다음 일정** — 2017 / 134 / 8 / 2027, 그리고 `2026. 12. 11 — 12 · 2026 겨울엠티(진행 예정, 경주 블랑 스파펜션)`.
4. **10년 연대기** — 2017→2027을 스크롤로 훑는 스티키 보드. 연도에 따라 에피소드가 바뀝니다. 왼쪽 제목 아래에는 공식 로고와 별개로 **10주년 기념 로고**(`assets/logo-10th.svg`)를 엠블럼으로 따로 두고, 그 아래에 로고 설명을 붙였습니다.
5. **숫자** — 134개 게시물 / 100,000km / −2,000,000원 / 구성원 8명.
6. **하이라이트** — 14장 캐러셀(첫 장은 다가오는 겨울엠티, 둘째 장은 12월 9일 올라온 창립 10주년 포스터, 셋째 장은 홈페이지 오픈 소식). 숫자·인용 카드도 실제 인스타그램 게시물 이미지를 배경으로 깔고 있어 빈 텍스트 카드가 없습니다.
7. **아카이브** — 필터 탭(전체·MT·먹거리·인물·공지·릴스) + 실제 게시물 사진 그리드. 사진을 누르면 원래 게시물로 갑니다. 마지막 `인스타그램에서 더 보기` 타일은 `span 2`로 4열·3열·2열 모두에서 남는 칸을 채웁니다(`grid-auto-flow: dense`).
8. **구성원** — 2026 하계 MT 중앙운영위원회 기준 8명 + 오픈 자리.
9. **로고** — 공모전 선정 공식 로고와 컬러 변주(딥그린·블랙·화이트), 규격 표.
10. **선언문 · FAQ · 클로징**.

## 배포

`main`과 `gh-pages` 두 브랜치에 같은 내용이 올라가 있고, GitHub Pages는 `gh-pages`(루트)를 바라봅니다.
모든 경로가 상대 경로(`./`)라서 하위 경로(`/myeongdo/`)에서 그대로 동작합니다.

```bash
git add -A && git commit -m "update"
git push origin main
git push origin main:gh-pages
```

## 메모

- 폰트는 **Pretendard Variable**(jsDelivr CDN, 동적 서브셋)을 먼저 쓰고, 로드되지 않으면 기기 시스템 폰트(Apple SD Gothic Neo / SF Pro, Noto Sans KR 계열)로 떨어집니다. `명예의 전당` 제목만 **Noto Serif KR 700**(Google Fonts)을 쓰고, 실패하면 기기 명조체로 떨어집니다.
- 명예의 전당 명패 목록은 `data/myeongdo.json`의 `hallOfHonor`(`members`·`sponsors`·`partners`·`fans`)·`sponsors`와 맞춰 둡니다. 명패는 20개 고정입니다.
- `assets/archive/`에는 `@myeongdo_official` 실제 게시물 이미지가 들어 있습니다. 히어로·카드·타일 어디에도 그림 없는 빈 카드는 없습니다.
- 로고는 2026년 공모전 선정작이며, `index.html`의 `#mark` 심볼이 그 형태(ㅁ의 우상단·우하단 대각선 컷과 ㄷ의 연결)를 벡터로 옮긴 것입니다.
- 아카이브 사진은 `@myeongdo_official` 게시물에서 내려받아 4:5로 크롭했습니다. 각 타일이 원본 게시물로 연결됩니다.
- **첫 진입은 항상 맨 위(거대 `명도` 히어로, `scrollY = 0`)에서 시작합니다.** iOS Safari가 새로고침·뒤로가기·bfcache 복원에서 이전 스크롤 위치(예: 명예의 전당 하단)를 되살리는 것을 막으려고, `<head>` 인라인 스크립트에서 `history.scrollRestoration = 'manual'`을 걸고 `js/main.js` 첫머리의 `startAtTop()`이 `DOMContentLoaded`·`load`·`pageshow` 뒤 약 3초간 `window.scrollTo(0, 0)`을 다시 보장합니다(사용자가 화면을 먼지만 정지). `#honor` 같은 해시로 들어온 경우에는 그 섹션으로 정상 이동하고, 네비게이션 앵커 이동도 그대로 동작합니다.
- `prefers-reduced-motion`에서는 스크롤 애니메이션 없이 모든 장면이 정적으로 표시됩니다.
- 캐러셀은 네이티브 가로 스크롤 + scroll-snap이라 터치 스와이프가 그대로 됩니다. 키보드 ←/→, Home/End도 됩니다.
