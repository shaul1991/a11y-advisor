# a11y-advisor

> **API 키 없이 무료로 쓰는 웹 접근성(a11y) 자동 감사 CLI · 로컬 MCP 서버 · 실시간 DOM Chrome Extension — WCAG 2.2 · KWCAG 2.2 · EAA · 미국 ADA · 일본 JIS X 8341-3 매핑 및 AI 컨설팅 프롬프트 생성**

[English README](./README.md) · [자매 프로젝트: search-visibility](https://search-visibility.js.org/)

---

## 왜 `a11y-advisor`인가요?

기존 자동 검사 도구는 위반 셀렉터 목록만 출력하고 끝납니다. **`a11y-advisor`**는 결정론적 접근성 검사에 **무키(Zero-Key) AI 컨설팅 워크플로**를 결합했습니다.

- **글로벌·로컬 5대 규제 자동 매핑:** 모든 위반 항목을 **WCAG 2.2 (AA)**, **한국 KWCAG 2.2**, **유럽 EAA (EN 301 549)**, **미국 ADA 소송 리스크**, **일본 JIS X 8341-3**에 매핑합니다.
- **외부 API 키 불필요 (100% 로컬 실행):** 런타임 외부 의존성 0개. 개발자·디자이너·콘텐츠 역할별 액션과 **자동 검사가 잡지 못하는 나머지 ~60% 수동 검토 체크리스트**까지 포함한 **AI 컨설팅 프롬프트**를 즉시 생성해 Claude Code · Codex · Cursor · ChatGPT에 바로 붙여넣을 수 있습니다.
- **실시간 DOM Chrome Extension (MV3):** 실제 렌더링된 화면에서 **명도 대비(4.5:1 / 3:1)**, **WCAG 2.2 터치 타깃 크기(24×24px)**를 실측하고, 페이지 위 위반 요소를 빨간 테두리로 하이라이트합니다.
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
- `get_standard_mapping`: `wcag` · `kwcag` · `eaa` · `ada` · `jis` 기준별 규칙 매핑 조회

### 3. Chrome Extension (MV3)

1. `chrome://extensions`에서 **개발자 모드**를 켭니다.
2. **압축해제된 확장 프로그램을 로드합니다**를 클릭하고 `extension/` 폴더를 선택합니다.
3. 아무 웹페이지에서 아이콘을 클릭하면 실제 렌더링 DOM · 명도 대비 · 타깃 크기 실측, 요소 하이라이트, AI 컨설팅 프롬프트 복사를 바로 사용할 수 있습니다.

---

## 자매 프로젝트

SEO · AI 검색(GEO) · `robots.txt` 크롤러 점검 · `llms.txt` 검증이 필요하시다면 **[search-visibility](https://github.com/shaul1991/search-visibility)** (`https://search-visibility.js.org/`)도 함께 사용해 보세요.

## 라이선스

MIT
