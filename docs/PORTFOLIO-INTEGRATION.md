# 앱·웹 포트폴리오 통합 가이드

기존 자기소개 홈에 대표 앱·웹 7개, 전체 작업 기록 9묶음·34개, 기술 스택 7분야를 연결했습니다. 기술 스택은 실제 화면, 로컬 로고·아이콘, 적용 사례와 작업별 링크를 담은 카드로 관리하며, 추가 설명은 HTML의 네이티브 `<details>`로 펼쳐 읽습니다.

## 공개 경로

- `/`: 자기소개와 대표 작업을 함께 보여 주는 홈입니다. `/#works`는 대표작, `/#history`는 전체 작업 기록, `/#skills`는 기술 스택입니다.
- `/portfolio`, `/portfolio/`, `/portfolio/index.html`: 홈으로 영구 이동하며 기존 해시 링크도 유지합니다.
- `/portfolio/gappun.html`, `meal.html`, `studio.html`, `bibi.html`, `dashboard.html`, `diary.html`, `blog.html`: 프로젝트별 역할·실제 화면·결과를 설명하는 상세입니다.
- `/career/`: 기존 활동 기록·이력입니다. 작업 영역의 한 줄 링크로 홈의 `/#works`에 연결합니다.
- `/portfolio/portfolio.pdf`: 공개 PDF입니다. 웹 기술 카드의 사진·도구·적용 사례와 함께 관리하며, 갱신할 때 최종 PDF의 쪽수·SHA-256을 배포 파일과 대조합니다.

## 실제 편집 소스

- `index.html`: `#works`, `#history`, `#skills`의 제목·본문·실제 사진·기술명·작업별 링크와 네이티브 상세 설명입니다. 원래 소개와 기본으로 접힌 개인 공간은 유지합니다.
- `assets/portfolio-preview.css`: 카드의 이미지 비율, 로고 배치, 글자·간격과 PC·모바일 배치입니다.
- `index.html`의 `src`가 가리키는 로컬 로고·아이콘 파일: 기술 카드의 시각 자료입니다. 파일을 바꾸면 해당 `src`와 대체텍스트, 공개 목록도 함께 맞춥니다.
- `portfolio/*.html`, `portfolio/case.css`, `portfolio/media/`: 프로젝트 상세의 역할·설명·캡션·링크, 상세 스타일과 실제 화면 이미지입니다. `bibi.html`은 BIBI 인테리어 커뮤니티의 백엔드 기여를 설명하며, BYTE BACK 기록은 홈의 `#history`에서 관리합니다.
- `career/index.html`: 기존 이력을 보존하면서 홈 작업 목록에 연결하는 한 줄입니다.

기술 7분야의 앵커는 `stack-frontend`, `stack-visual`, `stack-server`, `stack-stores`, `stack-ops`, `stack-checks`, `stack-sec`를 그대로 유지합니다. 사진은 촬영·검증 시점과 내용에 맞는 캡션을 붙이고, 본인 판단·직접 작업과 팀·AI 구현·자동 검증을 구분합니다.

## 편집 ZIP과 참고 자료

편집 ZIP의 `integrated/`에는 기준 커밋 `e82e5420b06abf28d8657533170e99c84c912607` 대비 수정·추가 파일을 최종 배포 커밋과 같은 바이트로 담습니다. 전체 저장소가 필요한 경우 해당 배포 커밋에서 작업을 시작하고 같은 경로에 적용합니다. 배포 커밋과 관리 경로는 ZIP의 `웹판_편집안내.md`에서 확인합니다.

`편집자료/작업기록.json`은 이전 작업 분류와 공개 원문을 찾아보기 위한 참고 사본입니다. 현재 카드 구성과 사이트 반영은 위 HTML·CSS·로컬 이미지 소스에서 관리합니다.

## 반영과 검증

홈의 추가 문구나 링크를 바꾸면 `tools/portfolio/profile-contract.mjs`의 승인 내용도 맞춥니다. 공개 파일 추가 시 `tools/portfolio/public-files.mjs`, `.vercelignore`, 빌드·공개 경로를 함께 확인합니다. 이전 목록 주소의 이동은 `vercel.json`과 `server/app.mjs`에서 관리합니다.

Node.js 24에서 `npm test`, `npm run bra:test`, `npm run brb:test`, `npm run build`, `node scripts/check-portfolio-build.mjs`를 실행합니다. 홈·7개 상세·기존 이력을 PC와 모바일에서 확인하고 기존 Vercel 프로젝트에 반영합니다. 빌드 명령은 `npm run build`, 출력 폴더는 `public`이며 기존 인증·환경 설정을 유지합니다.
