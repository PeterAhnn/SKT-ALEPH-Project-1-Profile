# 포트폴리오 갤러리 통합 검토본

## 기준과 변경 범위

- 기준: 공개 main e82e5420b06abf28d8657533170e99c84c912607.
- 원본 저장소는 읽기 전용으로 유지했습니다. 이 검토본은 추적 소스의 별도 복사본입니다.
- contracts/profile-baseline.html의 정규화 SHA-256은 2a9efd3ac7e7ce294087180099339e1f13708b8a1783ad14be6bae0e70298a18 그대로입니다.
- 기존 /career/ 소스와 과거 배포 검증 스크립트는 변경하지 않았습니다.
- 원본 .env, 계정 DB, 개인 입력, Git 설정, node_modules, 과거 verification 자료는 복사하지 않았습니다. 의존성은 잠금 파일대로 별도 설치했습니다.

## 첫 화면과 새 공개 경로

첫 화면에 대표작 보기 버튼, 가뿐·뭐 먹지?·짤·카드 스튜디오의 실제 썸네일과 상세 링크를 추가했습니다. 기존 파랑 색상과 다크 테마 변수를 그대로 사용합니다.

- /portfolio/ 와 /portfolio/index.html
- /portfolio/gappun.html
- /portfolio/meal.html
- /portfolio/studio.html
- /portfolio/bibi.html
- /portfolio/dashboard.html
- /portfolio/diary.html
- /portfolio/blog.html
- /portfolio/portfolio.pdf
- /portfolio/case.css 와 검토한 media WebP 31개
- /portfolio 는 GET·HEAD에서 /portfolio/ 로 308 이동합니다.

tools/portfolio/public-files.mjs에 공개 파일 41개를 명시했습니다. 임의 경로나 디렉터리 전체를 공개하지 않습니다. 새 파일을 추가할 때 이 목록을 검토하여 갱신해야 합니다. /api 재작성과 인증·계정 자료 처리 코드는 유지했습니다.

갤러리에서 /career/#work로 돌아갈 수 있습니다. 기존 career/index.html은 과거 BR-B의 카드 이외 영역 보존 계약이 있어 별도 링크를 추가하지 않았습니다.

## 보존 계약

첫 화면의 세 추가 블록은 PORTFOLIO ADDITION 표시로 분리했습니다. tools/portfolio/profile-contract.mjs는 그 안의 내용도 승인된 문자열과 정확히 일치하는지 검사합니다. 임의의 코드를 표시 안에 넣어 기존 검사를 피할 수 없습니다.

scripts/check-source.mjs와 BR-B의 현재 원문 보존 회귀검사는 이 세 블록만 확인·제거한 다음 기존 T01 원문과 비교합니다. 기존 T08 표시와 공식 기준 47개는 변경하지 않았습니다.

scripts/check-production-public.mjs와 tools/brb/verify-public.mjs는 과거 커밋·배포 기록을 고정 검증하므로 원본 그대로 두었습니다. 새 통합본의 배포 검증을 과거 커밋의 검증으로 표시하면 안 됩니다.

## 빌드와 검사

- npm ci --ignore-scripts --no-audit --no-fund
- npm test
- npm run bra:test
- npm run brb:test
- npm run build
- node scripts/check-portfolio-build.mjs

빌드는 검토한 파일만 public에 복사합니다. 새 public/portfolio 출력만 정리하며, 실행 위치가 스크립트의 프로젝트 경로와 다르면 정리 전에 중단합니다. check-portfolio-build는 public 전체가 정확한 공개 파일 61개뿐인지, 원본 바이트와 같은지, 심볼릭 링크가 없는지 확인합니다.

2026.12.02 검토 결과:
- 기존 원문·비밀번호 입력란 부재·공식 기준 47개 검사 통과.
- BR-A 58/58 통과.
- npm test 40/41 통과. 기존 인증·세션·자료 격리 검사 38개와 새 원문·앱 응답 경계 검사는 통과했습니다.
- BR-B 21/23 통과.
- npm run build와 공개 출력 61개 정확 비교 통과.
- 새 포트폴리오 41개 파일의 앱 응답 바이트·MIME·HEAD 검증은 통과했습니다.
- 로컬 HTTP에서는 검토 기기의 응답 변형과 연결 재설정이 관찰되어 HTTP 검사 3개가 남았습니다. 이 검사를 제거하거나 결과를 통과로 바꾸지 않았으며, 보안 설정도 변경하지 않았습니다.
- 실제 로컬 별칭 /, /career/, /career/apps/login-policy/, /portfolio/ 는 200, /portfolio 는 308을 확인했습니다.
- 공개 배포, 저장소 쓰기, 로그인, 운영 DB 변경은 수행하지 않았습니다.

별도 integration-checks.log, integration-check-results.json, local-route-smoke.json에 실제 검사 결과가 남습니다. 이 파일들과 설치 캐시는 공개 출력 또는 overlay에 포함하지 않습니다.
