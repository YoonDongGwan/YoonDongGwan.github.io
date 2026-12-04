# 윤동관의 놀이터

GitHub Pages에서 운영하는 정적 기술 블로그입니다. 글 목록, 카테고리 필터, 정렬, 검색, Observability 시리즈, 글 상세 페이지를 제공합니다.

## 로컬 미리보기

Node.js 22 이상에서 다음 명령을 실행합니다. 외부 패키지 설치는 필요하지 않습니다.

```sh
npm run dev
```

브라우저에서 `http://127.0.0.1:4173`을 엽니다. 정적 파일만 생성하려면 `npm run build`를 실행합니다. 생성된 `dist/index.html` 파일은 직접 열 수도 있습니다.

## 글 관리

- `content/catalog.json`에는 글 제목, 요약, 발행일, 카테고리, 태그가 들어 있습니다.
- `content/posts/<slug>.html`에는 동일한 slug를 쓰는 글의 본문이 들어 있습니다.
- `content/media/`에는 본문에 쓰이는 이미지가 들어 있습니다. 본문에서는 `../../media/파일명`으로 참조합니다.
- 글을 수정한 뒤 다시 빌드하면 변경 사항이 반영됩니다. 사이트는 빌드 시점에 저장된 원고를 사용합니다.

## GitHub Pages 배포

GitHub 저장소의 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다. `main` 브랜치로 푸시하면 `.github/workflows/pages.yml`이 사이트를 빌드하고 배포합니다. **Actions → Publish GitHub Pages → Run workflow**에서도 시작할 수 있습니다. 프로젝트 사이트의 저장소 하위 경로와 사용자 사이트의 루트 경로를 모두 지원합니다.

포스팅 표지와 본문 첨부 이미지는 원래 색상을 유지합니다. 기존 2022년 글 3편은 소개의 ‘이전 블로그 글’과 원래 주소에서 열 수 있습니다.
