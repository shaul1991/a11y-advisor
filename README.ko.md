# a11y-advisor

<<<<<<< HEAD
> **API 키 없이 무료로 쓰는 웹 접근성(a11y) 자동 감사 CLI · 로컬 MCP 서버 · 실시간 DOM Chrome Extension — WCAG 2.2 · KWCAG 2.2 · EAA · 미국 ADA · 일본 JIS X 8341-3 매핑 및 AI 컨설팅 프롬프트 생성**
=======
> **API 키 없이 무료로 쓰는 웹 접근성(a11y) 자동 감사 CLI · 로컬 MCP 서버 · 실시간 DOM Chrome / Firefox Extension — WCAG 2.2 · KWCAG 2.2 · EAA · 미국 ADA · 일본 JIS X 8341-3 매핑 및 AI 컨설팅 프롬프트 생성**
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

[English README](./README.md) · [자매 프로젝트: search-visibility](https://search-visibility.js.org/)

---

## 왜 `a11y-advisor`인가요?

개발 중 접근성 문제를 찾는 공개 베타입니다. 점수는 제출한 화면에서 실행한 자동 검사 결과를 요약합니다. 기준 충족 여부는 키보드·스크린리더 등 수동 점검을 마친 검토자가 판단합니다.

- **글로벌·로컬 5대 규제 자동 매핑:** 모든 위반 항목을 **WCAG 2.2 (AA)**, **한국 KWCAG 2.2**, **유럽 EAA (EN 301 549)**, **미국 ADA 소송 리스크**, **일본 JIS X 8341-3**에 매핑합니다.
- **외부 API 키 불필요 (100% 로컬 실행):** 런타임 외부 의존성 0개. 개발자·디자이너·콘텐츠 역할별 액션과 **수동 검토 체크리스트**까지 포함한 **AI 컨설팅 프롬프트**를 즉시 생성해 Claude Code · Codex · Cursor · ChatGPT에 바로 붙여넣을 수 있습니다.
<<<<<<< HEAD
- **실시간 DOM Chrome Extension (MV3):** 실제 렌더링된 화면에서 **명도 대비(4.5:1 / 3:1)**, **WCAG 2.2 터치 타깃 크기(24×24px)**를 실측하고, 페이지 위 위반 요소를 빨간 테두리로 하이라이트합니다.
=======
- **실시간 DOM 브라우저 확장 프로그램 (MV3):** Chrome과 Firefox에서 실제 렌더링된 화면의 **명도 대비(4.5:1 / 3:1)**, **WCAG 2.2 터치 타깃 크기(24×24px)**를 실측하고 위반 요소를 하이라이트합니다.
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
- **로컬 MCP 서버 내장:** Claude Code · Codex · Cursor에 `a11y-advisor mcp`를 연결하면 코딩 에이전트가 직접 접근성을 검사하고 로컬 코드를 패치할 수 있습니다.

---

## 빠른 시작

### 1. CLI

```bash
# 공개 URL 또는 로컬 HTML 파일 접근성 감사
npx a11y-advisor check https://example.com --lang ko --standard kwcag

# Claude / Codex / Cursor 복사용 AI 컨설팅 프롬프트 출력
npx a11y-advisor check https://example.com --lang ko --standard kwcag --prompt

# 오프라인 단일 HTML 컨설팅 리포트 생성
npx a11y-advisor check https://example.com --lang ko --html a11y-report.html

# CI/CD 품질 게이트 (80점 미만 또는 critical 위반 시 실패)
npx a11y-advisor check ./dist/index.html --min-score 80 --fail-on critical
```

크롤 모드에서도 CI 기준을 적용합니다. 최소 점수는 검사한 페이지의 평균으로 계산하고 심각도는 각 페이지에서 확인합니다. 기준 미달, 페이지 검사 실패, 검사한 페이지가 0개인 크롤은 종료 코드 `1`을 반환합니다. 잘못된 기준 옵션은 `2`를 반환합니다. 크롤 JSON에서 수집한 결과와 실패 사유를 함께 확인할 수 있습니다.

렌더링된 페이지를 검사하려면 같은 프로젝트에 CLI와 Playwright를 설치합니다.

```bash
npm install --save-dev a11y-advisor playwright
npx playwright install chromium
npx a11y-advisor check https://example.com --browser --json
```

#### 모바일 메뉴 열기 전후 검사

위 패키지를 설치한 프로젝트에서 실행합니다. 첫 인수는 페이지 URL, `--open-menu`는 여는 버튼의 CSS 선택자, `--menu-visible`은 열린 상태에서 보여야 할 메뉴 또는 메뉴 안 항목의 CSS 선택자입니다. 각 선택자는 요소 하나를 가리켜야 합니다.

```bash
npx a11y-advisor check https://www.w3.org/WAI/fundamentals/accessibility-intro/ \
  --browser --mobile --open-menu '#openmenu' --menu-visible 'nav.mainnav' \
  --lang ko --html mobile-menu.html --json > mobile-menu.json
```

`--mobile`은 Chromium에서 Pixel 7의 모바일 뷰포트와 터치를 에뮬레이션합니다. 메뉴 버튼에 `aria-controls`로 패널 ID 하나가 연결되어 있으면 `--menu-visible`을 생략할 수 있습니다. 내용이 비동기로 로드되는 메뉴는 검토할 항목을 `--menu-visible`로 지정하세요. 메뉴 표시를 확인할 수 없으면 검사가 실패합니다.

JSON의 `initialAudit`에 진입 시점의 결과가, 최상위 `findings`와 `summary`에 메뉴가 열린 뒤의 **전체 페이지** 결과가 들어갑니다. HTML 보고서에서도 진입 시점의 결과를 펼쳐 볼 수 있습니다. CI 점수와 심각도 기준은 메뉴가 열린 상태에 적용됩니다. 모바일 진입 화면만 보려면 `--browser --mobile`로 실행하세요.

`--vpat <파일.md>`와 `--kwcag-report <파일.html>`는 수동 검토용 자료를 생성합니다. 실행 근거와 발견 사항을 확인한 뒤 검토자가 적합성 판정을 작성합니다.

### 2. 로컬 MCP 서버 연결

```json
{
  "mcpServers": {
    "a11y-advisor": {
      "command": "npx",
      "args": ["-y", "a11y-advisor", "mcp"]
    }
  }
}
```

제공 MCP 도구:
- `audit_url`: 공개 URL(SSRF 차단 포함) 접근성 감사 + 규제 매핑 + AI 컨설팅 프롬프트
- `audit_html`: 네트워크 없이 HTML/컴포넌트 마크업 스니펫 즉시 감사
- `crawl_site`: 같은 출처의 여러 페이지 검사
- `generate_vpat`: 수동 적합성 검토용 초안 생성
- `compare_audits`: 두 검사 결과 비교
- `get_standard_mapping`: `wcag` · `kwcag` · `eaa` · `ada` · `jis` 기준별 규칙 매핑 조회

<<<<<<< HEAD
### 3. Chrome Extension (MV3)

1. `chrome://extensions`에서 **개발자 모드**를 켭니다.
2. **압축해제된 확장 프로그램을 로드합니다**를 클릭하고 `extension/` 폴더를 선택합니다.
3. 아무 웹페이지에서 아이콘을 클릭하면 실제 렌더링 DOM · 명도 대비 · 타깃 크기 실측, 요소 하이라이트, AI 컨설팅 프롬프트 복사를 바로 사용할 수 있습니다.
=======
### 3. 브라우저 확장 프로그램 (MV3)

[최신 GitHub 릴리스](https://github.com/shaul1991/a11y-advisor/releases/latest)에서 Chrome과 Firefox용 압축 파일을 내려받을 수 있습니다.

#### Chrome

1. `chrome://extensions`에서 **개발자 모드**를 켭니다.
2. **압축해제된 확장 프로그램을 로드합니다**를 클릭하고 `extensions/chrome/` 폴더를 선택하거나 릴리스의 `a11y-advisor-chrome-extension.zip`을 압축 해제해 선택합니다.
3. 웹페이지에서 `a11y-advisor` 아이콘을 클릭해 DOM 접근성을 검사하고, 문제 요소를 강조 표시하며, AI 컨설팅 프롬프트를 복사합니다.

#### Firefox

1. `about:debugging#/runtime/this-firefox`를 엽니다.
2. **임시 부가 기능 로드…**를 클릭하고 `extensions/firefox/manifest.json` 또는 릴리스에서 압축 해제한 Firefox 폴더의 `manifest.json`을 선택합니다.
3. 웹페이지에서 아이콘을 클릭해 DOM 접근성을 검사하고 문제 요소를 강조 표시하며 보고서를 복사합니다.
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

---

## 자매 프로젝트

SEO · AI 검색(GEO) · `robots.txt` 크롤러 점검 · `llms.txt` 검증이 필요하시다면 **[search-visibility](https://github.com/shaul1991/search-visibility)** (`https://search-visibility.js.org/`)도 함께 사용해 보세요.

## 라이선스

MIT
