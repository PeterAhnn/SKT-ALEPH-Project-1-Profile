# 앱·웹 포트폴리오 통합 가이드

기존 자기소개 홈을 유지하고, 원래 소개 섹션 뒤에 앱·웹 작업 7개와 활동 기록·이력 연결을 추가한 구성입니다. 별도 목록 대신 홈에서 작업을 둘러보고 각 상세 페이지로 이동합니다.

## 공개 경로

- `/`: 자기소개, 작업 7개, 이력 연결을 함께 보여 주는 홈입니다.
- `/portfolio`, `/portfolio/`, `/portfolio/index.html`: 홈으로 영구 이동합니다. 기존 작업 목록의 해시 링크도 홈의 해당 위치로 이어집니다.
- `/portfolio/gappun.html`, `meal.html`, `studio.html`, `bibi.html`, `dashboard.html`, `diary.html`, `blog.html`: 프로젝트 상세입니다.
- `/portfolio/portfolio.pdf`: 포트폴리오 PDF입니다.
- `/career/`: 기존 활동 기록·이력입니다. 작업 영역에 홈의 `/#works`로 연결하는 한 줄을 추가합니다.

## 편집할 파일

- `index.html`: 원래 소개 뒤의 작업 카드와 이력 연결입니다. 원래 소개와 패스키 영역은 유지합니다.
- `assets/portfolio-preview.css`: 홈에 추가한 작업 영역의 배치와 반응형 스타일입니다.
- `portfolio/*.html`: 프로젝트별 역할, 설명, 실제 화면 캡션과 링크입니다. `portfolio/index.html`은 이전 목록 주소의 대체 안내입니다.
- `portfolio/case.css`, `portfolio/media/`, `portfolio/portfolio.pdf`: 상세 스타일, 실제 화면 이미지, 공개 PDF입니다.
- `career/index.html`: 홈의 작업 목록으로 돌아가는 한 줄 연결입니다.

홈의 추가 문구나 링크를 바꾸면 `tools/portfolio/profile-contract.mjs`의 승인 내용도 함께 맞춥니다. 공개 파일을 추가하면 `tools/portfolio/public-files.mjs`, `.vercelignore`, 빌드·공개 경로를 함께 확인합니다. `vercel.json`과 `server/app.mjs`의 이전 목록 주소 이동 규칙은 같은 동작을 유지합니다.

## 반영과 배포

Node.js 24 환경에서 의존성을 설치하고 `npm test`, `npm run bra:test`, `npm run brb:test`, `npm run build`, `node scripts/check-portfolio-build.mjs`를 실행합니다. 홈·상세·PDF·기존 이력을 PC와 모바일에서 확인한 뒤 변경을 커밋하고 기존 Vercel 프로젝트에 Production으로 배포합니다. Vercel 빌드 명령은 `npm run build`, 출력 폴더는 `public`입니다. 기존 인증·환경 설정은 유지합니다.
