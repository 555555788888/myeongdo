# 명도 — Myeongdo

찐친 크루 **명도(@myeongdo_official)** 공식 홈페이지입니다.
Apple 제품 페이지 구성(스크롤 리빌 · 스티키 스토리텔링 · 가로 갤러리 · 아코디언)을 참고해
외부 라이브러리 없이 정적 파일만으로 만들었습니다.

- 배포 주소: <https://555555788888.github.io/myeongdo/>
- 인스타그램: <https://www.instagram.com/myeongdo_official>
- 리틀리: <https://litt.ly/myeongdo_official>

## 구성

```
index.html            페이지 전체 (모든 섹션 마크업)
css/style.css         디자인 토큰 · 레이아웃 · 반응형 · 애니메이션
js/main.js            스크롤 리빌, 스티키 숫자 스토리, 캐러셀, 아코디언, 구성원 렌더
data/myeongdo.json    구성원 · 오픈 자리 데이터 (여기만 고치면 명단이 바뀝니다)
assets/favicon.svg    ㅁㄷ 모노그램 파비콘
assets/apple-touch-icon.png
assets/og-image.png   공유 카드 이미지 (1200×630)
qa-desktop.png        1440×900 QA 스크린샷
qa-mobile.png         390×844 QA 스크린샷
.nojekyll             GitHub Pages Jekyll 처리 생략
```

## 구성원 추가하기

`data/myeongdo.json`의 `members` 배열에 항목을 넣으면 카드가 자동으로 추가됩니다.
초기 글자는 `initial`, 강조색은 `accent`(딥 그린 계열), 스펙 표는 `spec` 배열(`k`/`v`)입니다.
카드가 늘어나면 데스크톱 3열 · 태블릿 2열 · 모바일 1열로 흐르고, `다음 자리` 카드는 항상 마지막에 붙습니다.

```json
{
  "id": "newbie",
  "name": "홍길동",
  "initial": "길",
  "role": "역할",
  "spec": [{ "k": "포지션", "v": "..." }],
  "line": "한마디",
  "accent": "#0f2e1f"
}
```

> `file://`로 바로 열면 `fetch`가 막혀 내장 기본 명단으로 보입니다. 서버(로컬 HTTP 또는 GitHub Pages)로 열면 JSON이 적용됩니다.

## 배포

`main`과 `gh-pages` 두 브랜치에 같은 내용이 올라가 있고, GitHub Pages는 `gh-pages`(루트)를 바라봅니다.
정적 파일만 쓰고 모든 경로가 상대 경로(`./`)라서 하위 경로(`/myeongdo/`)에서도 그대로 동작합니다.

```bash
git add -A && git commit -m "update"
git push origin main
git push origin main:gh-pages
```

- 저장소 이름을 바꾸면 `index.html`의 `og:image`·`twitter:image` 절대 주소도 함께 바꿔 주세요.
- 폰트는 기기 시스템 폰트(Apple SD Gothic Neo / SF Pro, 없으면 Noto Sans KR 계열)를 쓰므로
  웹폰트 다운로드가 없습니다.

## 접근성 · 동작 메모

- 모든 인터랙션은 키보드로도 됩니다(캐러셀 ←/→, Home/End, 아코디언 Enter/Space).
- `prefers-reduced-motion`에서는 애니메이션과 스크롤 리빌이 즉시 표시로 바뀝니다.
- 캐러셀은 네이티브 가로 스크롤 + scroll-snap이라 터치 스와이프가 그대로 됩니다.
- 다크 섹션(스토리·선언문)과 라이트 섹션(하이라이트·아카이브·구성원·FAQ)이 교차합니다.
