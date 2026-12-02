import assert from 'node:assert/strict';

// Exact approved additions; arbitrary content inside a marker is rejected.
export const portfolioAdditions = [
  "<!-- PORTFOLIO ADDITION START -->\n  <link rel=\"stylesheet\" href=\"/assets/portfolio-preview.css\" />\n<!-- PORTFOLIO ADDITION END -->\n",
  "<!-- PORTFOLIO ADDITION START -->\n          <a class=\"button\" href=\"/portfolio/\">대표작 보기</a>\n<!-- PORTFOLIO ADDITION END -->\n",
  "<!-- PORTFOLIO ADDITION START -->\n    <section class=\"container portfolio-preview\" aria-labelledby=\"portfolio-preview-title\" data-portfolio-preview>\n      <div class=\"portfolio-preview-heading\">\n        <div><p class=\"eyebrow\">SELECTED WORK</p><h2 id=\"portfolio-preview-title\">대표 프로젝트</h2></div>\n        <a class=\"portfolio-preview-all\" href=\"/portfolio/\">전체 프로젝트 보기 <span aria-hidden=\"true\">→</span></a>\n      </div>\n      <div class=\"portfolio-preview-grid\">\n        <a class=\"portfolio-preview-card\" href=\"/portfolio/gappun.html\">\n          <img src=\"/portfolio/media/gappun-cover.webp\" alt=\"가뿐의 지도와 주변 화장실 검색 결과 화면\" width=\"640\" height=\"400\" loading=\"lazy\" />\n          <div><p class=\"portfolio-preview-kind\">위치 기반 앱</p><h3>가뿐</h3><p>반경과 시설 조건으로 찾는 주변 화장실 안내</p><span>자세히 보기 →</span></div>\n        </a>\n        <a class=\"portfolio-preview-card\" href=\"/portfolio/meal.html\">\n          <img src=\"/portfolio/media/meal-cover.webp\" alt=\"뭐 먹지?의 메뉴 추천과 주변 식당 화면\" width=\"640\" height=\"400\" loading=\"lazy\" />\n          <div><p class=\"portfolio-preview-kind\">메뉴 추천 웹</p><h3>뭐 먹지?</h3><p>음식 선택에서 실제 메뉴·가격·출처 확인까지</p><span>자세히 보기 →</span></div>\n        </a>\n        <a class=\"portfolio-preview-card\" href=\"/portfolio/studio.html\">\n          <img src=\"/portfolio/media/studio-cover.webp\" alt=\"짤·카드 스튜디오의 이미지 편집 화면\" width=\"640\" height=\"400\" loading=\"lazy\" />\n          <div><p class=\"portfolio-preview-kind\">브라우저 편집 도구</p><h3>짤·카드 스튜디오</h3><p>사진과 한글 문구를 채널별 이미지로 제작</p><span>자세히 보기 →</span></div>\n        </a>\n      </div>\n    </section>\n<!-- PORTFOLIO ADDITION END -->\n"
];

export function stripPortfolioAdditions(html, { required = false } = {}) {
  const source = html.replace(/\r\n/gu, '\n');
  const pattern = /<!-- PORTFOLIO ADDITION START -->[\s\S]*?<!-- PORTFOLIO ADDITION END -->\n?/gu;
  const found = [...source.matchAll(pattern)].map(match => match[0]);
  const starts = source.match(/<!-- PORTFOLIO ADDITION START -->/gu) || [];
  const ends = source.match(/<!-- PORTFOLIO ADDITION END -->/gu) || [];
  assert.equal(starts.length, ends.length, 'Portfolio addition markers are unbalanced.');
  assert.equal(found.length, starts.length, 'A portfolio addition marker is malformed.');
  if (!found.length && !required) return source;
  assert.deepEqual(found, portfolioAdditions, 'Only the three exact approved portfolio additions may differ from the original profile.');
  return source.replace(pattern, '');
}
