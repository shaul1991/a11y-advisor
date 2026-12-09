export const STANDARDS = {
  wcag: {
    id: 'wcag',
    name: { en: 'WCAG 2.2 (AA)', ko: 'WCAG 2.2 (AA)' },
    region: { en: 'Global (W3C)', ko: '글로벌 (W3C)' },
    url: 'https://www.w3.org/TR/WCAG22/'
  },
  kwcag: {
    id: 'kwcag',
    name: { en: 'KWCAG 2.2', ko: 'KWCAG 2.2 (한국형 웹 접근성 지침)' },
    region: { en: 'South Korea', ko: '대한민국' },
    url: 'https://www.wah.or.kr/'
  },
  eaa: {
    id: 'eaa',
    name: { en: 'EAA (EN 301 549)', ko: 'EAA (유럽 접근성법 / EN 301 549)' },
    region: { en: 'European Union', ko: '유럽연합 (EU)' },
    url: 'https://eur-lex.europa.eu/eli/dir/2019/882/oj'
  },
  ada: {
    id: 'ada',
    name: { en: 'ADA Title II / III', ko: '미국 ADA (장애인법)' },
    region: { en: 'United States', ko: '미국' },
    url: 'https://www.ada.gov/resources/web-guidance/'
  },
  jis: {
    id: 'jis',
    name: { en: 'JIS X 8341-3:2016', ko: 'JIS X 8341-3 (일본 웹 접근성 규격)' },
    region: { en: 'Japan', ko: '일본' },
    url: 'https://waic.jp/docs/jis2016/'
  }
};

export const SEVERITY_WEIGHT = {
  critical: 14,
  serious: 8,
  moderate: 4,
  minor: 2
};

export const RULES = {
  'html-has-lang': {
    id: 'html-has-lang',
    severity: 'serious',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '3.1.1 (A)',
      kwcag: '3.1.1 기본 언어 표시',
      eaa: 'EN 301 549 §9.3.1.1',
      ada: 'Screen reader pronunciation failure',
      jis: '3.1.1 (A)'
    },
    title: {
      en: 'Missing or invalid <html> lang attribute',
      ko: '<html> 요소의 lang 속성 누락 또는 잘못된 값'
    },
    impact: {
      en: 'Screen readers cannot select the right voice/pronunciation profile for the page.',
      ko: '스크린리더가 페이지 기본 언어를 인식하지 못해 잘못된 발음으로 읽습니다.'
    },
    fix: {
      en: 'Add a valid BCP 47 language code to the root element, e.g. <html lang="en"> or <html lang="ko">.',
      ko: '루트 요소에 유효한 BCP 47 언어 코드를 지정하세요. 예: <html lang="ko"> 또는 <html lang="en">.'
    }
  },
  'document-title': {
    id: 'document-title',
    severity: 'serious',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '2.4.2 (A)',
      kwcag: '2.4.2 제목 제공',
      eaa: 'EN 301 549 §9.2.4.2',
      ada: 'Page identification failure',
      jis: '2.4.2 (A)'
    },
    title: {
      en: 'Missing or empty <title> element',
      ko: '문서 <title> 요소 누락 또는 비어 있음'
    },
    impact: {
      en: 'Users relying on screen readers or browser tabs cannot identify the page purpose.',
      ko: '스크린리더 사용자와 탭 탐색 사용자가 현재 페이지의 목적을 파악할 수 없습니다.'
    },
    fix: {
      en: 'Provide a concise, unique <title> inside <head> describing the current page.',
      ko: '<head> 안에 현재 페이지의 핵심 주제를 설명하는 고유한 <title>을 작성하세요.'
    }
  },
  'meta-viewport-zoom': {
    id: 'meta-viewport-zoom',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '1.4.4 (AA)',
      kwcag: '1.4.4 텍스트 크기 조정',
      eaa: 'EN 301 549 §9.1.4.4',
      ada: 'Low-vision magnification blocked',
      jis: '1.4.4 (AA)'
    },
    title: {
      en: 'Viewport meta disables pinch-to-zoom',
      ko: 'viewport 메타 태그가 화면 확대를 차단함'
    },
    impact: {
      en: 'Low-vision mobile users cannot zoom in when user-scalable=no or maximum-scale < 2 is set.',
      ko: 'user-scalable=no 또는 maximum-scale < 2 설정은 저시력 모바일 사용자의 화면 확대를 막습니다.'
    },
    fix: {
      en: 'Remove user-scalable=no and ensure maximum-scale is omitted or >= 5.',
      ko: 'user-scalable=no를 제거하고 maximum-scale 제한을 없애거나 5 이상으로 설정하세요.'
    }
  },
  'img-alt': {
    id: 'img-alt',
    severity: 'critical',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '1.1.1 (A)',
      kwcag: '1.1.1 적절한 대체 텍스트 제공',
      eaa: 'EN 301 549 §9.1.1.1',
      ada: 'Top ADA litigation trigger (#1)',
      jis: '1.1.1 (A)'
    },
    title: {
      en: 'Image missing alt attribute',
      ko: '<img> 요소에 alt 속성 누락'
    },
    impact: {
      en: 'Screen readers announce raw file paths or skip meaningful visual information.',
      ko: '스크린리더가 파일명을 그대로 읽거나 핵심 시각 정보를 전달하지 못합니다.'
    },
    fix: {
      en: 'Add meaningful alt text describing the image purpose, or alt="" for purely decorative images.',
      ko: '이미지의 핵심 의미를 담은 alt 텍스트를 추가하고, 순수 장식용 이미지는 alt=""로 명시하세요.'
    }
  },
  'img-alt-suspicious': {
    id: 'img-alt-suspicious',
    severity: 'moderate',
    role: 'content',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '1.1.1 (A)',
      kwcag: '1.1.1 적절한 대체 텍스트 제공',
      eaa: 'EN 301 549 §9.1.1.1',
      ada: 'Non-descriptive alternative text',
      jis: '1.1.1 (A)'
    },
    title: {
      en: 'Image alt text looks like a filename or placeholder',
      ko: '이미지 alt 속성이 파일명 또는 의미 없는 임시 문구임'
    },
    impact: {
      en: 'Placeholder alt values like "IMG_0123.png" or "image" provide no useful context.',
      ko: '"IMG_0123.png", "image", "사진" 같은 값은 시각장애 사용자에게 아무 정보를 주지 못합니다.'
    },
    fix: {
      en: 'Replace filename/placeholder alt text with a concise description of what the image conveys.',
      ko: '파일명·임시 문구 대신 이미지가 전달하는 정보와 맥락을 간결하게 설명하세요.'
    }
  },
  'form-label': {
    id: 'form-label',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '1.3.1 (A) / 3.3.2 (A)',
      kwcag: '3.3.2 레이블 제공',
      eaa: 'EN 301 549 §9.3.3.2',
      ada: 'Top ADA litigation trigger (forms)',
      jis: '3.3.2 (A)'
    },
    title: {
      en: 'Form control missing an accessible label',
      ko: '입력 서식(input/select/textarea)에 접근 가능한 레이블 누락'
    },
    impact: {
      en: 'Assistive tech users cannot tell what data to enter into unlabeled form fields.',
      ko: '보조공학 사용자가 해당 입력란에 어떤 정보를 입력해야 하는지 알 수 없습니다.'
    },
    fix: {
      en: 'Associate a visible <label for="id"> element, wrap the control in <label>, or provide aria-label / aria-labelledby.',
      ko: '<label for="id">로 명시적으로 연결하거나 <label>로 감싸고, 시각적 레이블이 불가능하면 aria-label/aria-labelledby를 지정하세요.'
    }
  },
  'button-name': {
    id: 'button-name',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '4.1.2 (A)',
      kwcag: '4.1.2 이름, 역할, 값',
      eaa: 'EN 301 549 §9.4.1.2',
      ada: 'Top ADA litigation trigger (empty buttons)',
      jis: '4.1.2 (A)'
    },
    title: {
      en: 'Button has no accessible name',
      ko: '버튼(<button>)에 접근 가능한 이름 누락'
    },
    impact: {
      en: 'Icon-only buttons without text or aria-label are announced simply as "button".',
      ko: '아이콘만 있고 텍스트나 aria-label이 없는 버튼은 스크린리더에서 "버튼"으로만 읽힙니다.'
    },
    fix: {
      en: 'Add visible text, an sr-only span, or an explicit aria-label (e.g. aria-label="Close modal").',
      ko: '버튼 내부 텍스트, sr-only 텍스트, 또는 명확한 aria-label(예: aria-label="닫기")을 추가하세요.'
    }
  },
  'link-name': {
    id: 'link-name',
    severity: 'critical',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '2.4.4 (A) / 4.1.2 (A)',
      kwcag: '2.4.4 링크 목적 (맥락에서)',
      eaa: 'EN 301 549 §9.2.4.4',
      ada: 'Top ADA litigation trigger (empty links)',
      jis: '2.4.4 (A)'
    },
    title: {
      en: 'Link has no discernible text',
      ko: '링크(<a>)에 식별 가능한 텍스트 누락'
    },
    impact: {
      en: 'Empty icon or image links cannot be understood when navigating link lists.',
      ko: '텍스트나 대체 텍스트가 없는 링크는 링크 목록 탐색 시 목적지를 알 수 없습니다.'
    },
    fix: {
      en: 'Provide descriptive link text, image alt text inside the link, or aria-label.',
      ko: '링크 목적을 알 수 있는 텍스트, 내부 이미지의 alt, 또는 aria-label을 제공하세요.'
    }
  },
  'link-ambiguous': {
    id: 'link-ambiguous',
    severity: 'minor',
    role: 'content',
    mode: 'both',
    legalRisk: 'low',
    standards: {
      wcag: '2.4.4 (A)',
      kwcag: '2.4.4 링크 목적 (맥락에서)',
      eaa: 'EN 301 549 §9.2.4.4',
      ada: 'Unclear link destination',
      jis: '2.4.4 (A)'
    },
    title: {
      en: 'Ambiguous link text (e.g., "click here", "more")',
      ko: '모호한 링크 문구 ("여기 클릭", "더보기", "자세히")'
    },
    impact: {
      en: 'Screen reader users navigating by links hear repeated "Read more" with no context.',
      ko: '링크 목록만 모아 탐색할 때 "더보기"가 반복되어 어디로 이동하는지 알기 어렵습니다.'
    },
    fix: {
      en: 'Use specific text or add aria-label (e.g., "Read pricing details" instead of "More").',
      ko: '"더보기" 대신 "요금제 자세히 보기"처럼 구체적으로 쓰거나 aria-label로 대상을 보충하세요.'
    }
  },
  'landmark-main': {
    id: 'landmark-main',
    severity: 'moderate',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '1.3.1 (A) / 2.4.1 (A)',
      kwcag: '2.4.1 반복 영역 건너뛰기',
      eaa: 'EN 301 549 §9.2.4.1',
      ada: 'Navigation landmark missing',
      jis: '2.4.1 (A)'
    },
    title: {
      en: 'Document missing a <main> landmark',
      ko: '페이지에 <main> 랜드마크 요소 누락'
    },
    impact: {
      en: 'Keyboard and screen reader users cannot jump directly to primary content.',
      ko: '스크린리더 사용자가 반복 메뉴를 건너뛰고 본문으로 바로 이동하기 어렵습니다.'
    },
    fix: {
      en: 'Wrap the primary page content in a single <main> element (or role="main").',
      ko: '페이지의 핵심 본문 영역을 하나의 <main> 요소(또는 role="main")로 감싸세요.'
    }
  },
  'skip-link': {
    id: 'skip-link',
    severity: 'moderate',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '2.4.1 (A)',
      kwcag: '2.4.1 반복 영역 건너뛰기',
      eaa: 'EN 301 549 §9.2.4.1',
      ada: 'Keyboard bypass mechanism missing',
      jis: '2.4.1 (A)'
    },
    title: {
      en: 'No skip-to-content link found before navigation',
      ko: '본문 바로가기(Skip Navigation) 링크 미확인'
    },
    impact: {
      en: 'Keyboard-only users must Tab through every header link on every page load.',
      ko: '키보드 전용 사용자가 페이지마다 상단 메뉴 전체를 Tab으로 지나가야 합니다.'
    },
    fix: {
      en: 'Place an anchor like <a href="#main" class="skip-link">Skip to main content</a> as the first focusable element.',
      ko: '문서 최상단에 <a href="#main">본문 바로가기</a> 링크를 배치하고 포커스 시 화면에 표시하세요.'
    }
  },
  'heading-h1': {
    id: 'heading-h1',
    severity: 'moderate',
    role: 'content',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '1.3.1 (A) / 2.4.6 (AA)',
      kwcag: '2.4.2 제목 제공',
      eaa: 'EN 301 549 §9.2.4.6',
      ada: 'Document structure unclear',
      jis: '2.4.6 (AA)'
    },
    title: {
      en: 'Page missing a primary <h1> heading',
      ko: '페이지에 대표 제목(<h1>) 누락'
    },
    impact: {
      en: 'Screen reader users frequently jump straight to <h1> to orient themselves.',
      ko: '스크린리더 사용자는 페이지 진입 후 <h1>으로 이동해 주제를 파악합니다.'
    },
    fix: {
      en: 'Include one clear <h1> heading that summarizes the main content of the page.',
      ko: '페이지 본문의 핵심 주제를 나타내는 <h1> 제목을 1개 배치하세요.'
    }
  },
  'heading-order': {
    id: 'heading-order',
    severity: 'moderate',
    role: 'content',
    mode: 'both',
    legalRisk: 'low',
    standards: {
      wcag: '1.3.1 (A)',
      kwcag: '1.3.1 정보와 관계',
      eaa: 'EN 301 549 §9.1.3.1',
      ada: 'Heading hierarchy skipped',
      jis: '1.3.1 (A)'
    },
    title: {
      en: 'Heading levels skip sequentially (e.g. <h1> to <h3>)',
      ko: '헤딩 계층이 단계를 건너뜀 (예: <h1> 다음 <h3>)'
    },
    impact: {
      en: 'Skipped heading levels confuse assistive technology outline navigation.',
      ko: '제목 단계를 건너뛰면 스크린리더 문서 개요 탐색 시 구조가 끊겨 보입니다.'
    },
    fix: {
      en: 'Keep heading levels sequential (h1 -> h2 -> h3) and style visual size with CSS instead.',
      ko: 'h1 -> h2 -> h3 순서를 지키고, 글자 크기는 태그가 아니라 CSS 클래스로 조절하세요.'
    }
  },
  'tabindex-positive': {
    id: 'tabindex-positive',
    severity: 'serious',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '2.4.3 (A)',
      kwcag: '2.1.2 초점 이동과 표시',
      eaa: 'EN 301 549 §9.2.4.3',
      ada: 'Broken keyboard focus order',
      jis: '2.4.3 (A)'
    },
    title: {
      en: 'Positive tabindex (> 0) disrupts natural focus order',
      ko: '양수 tabindex(> 0) 사용으로 자연스러운 초점 순서가 깨짐'
    },
    impact: {
      en: 'Elements with tabindex="1" or higher hijack keyboard Tab order unpredictably.',
      ko: 'tabindex="1" 이상의 값은 DOM 순서와 무관하게 먼저 포커스를 가로채 키보드 탐색을 혼란스럽게 합니다.'
    },
    fix: {
      en: 'Use tabindex="0" or "-1" only, and arrange focus order via natural DOM sequence.',
      ko: 'tabindex는 0 또는 -1만 사용하고, 초점 순서는 HTML DOM 순서로 맞추세요.'
    }
  },
  'aria-hidden-focus': {
    id: 'aria-hidden-focus',
    severity: 'serious',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: {
      wcag: '4.1.2 (A) / 1.3.1 (A)',
      kwcag: '4.1.2 이름, 역할, 값',
      eaa: 'EN 301 549 §9.4.1.2',
      ada: 'Focusable element hidden from AT',
      jis: '4.1.2 (A)'
    },
    title: {
      en: 'Focusable element inside aria-hidden="true"',
      ko: 'aria-hidden="true" 영역 내부에 포커스 가능한 요소 존재'
    },
    impact: {
      en: 'Keyboard users land on an invisible/silent element that screen readers ignore.',
      ko: '키보드 초점은 이동하지만 스크린리더가 요소를 숨겨 아무것도 읽지 않는 유령 초점이 발생합니다.'
    },
    fix: {
      en: 'Remove aria-hidden="true" or set tabindex="-1" / inert on hidden containers.',
      ko: 'aria-hidden="true"를 제거하거나 숨겨진 컨테이너에 inert 속성 또는 tabindex="-1"을 적용하세요.'
    }
  },
  'duplicate-id': {
    id: 'duplicate-id',
    severity: 'moderate',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '4.1.2 (A) / 1.3.1 (A)',
      kwcag: '4.1.1 마크업 오류 방지',
      eaa: 'EN 301 549 §9.4.1.2',
      ada: 'Broken ARIA/label references',
      jis: '4.1.2 (A)'
    },
    title: {
      en: 'Duplicate id attribute values in DOM',
      ko: '문서 내 중복된 id 속성 존재'
    },
    impact: {
      en: 'Duplicate IDs break <label for>, aria-labelledby, and aria-describedby bindings.',
      ko: 'id가 중복되면 <label for>, aria-labelledby, aria-describedby 참조가 잘못 연결됩니다.'
    },
    fix: {
      en: 'Ensure every id attribute in the document is unique.',
      ko: '문서 내 모든 id 속성값이 고유하도록 수정하세요.'
    }
  },
  'iframe-title': {
    id: 'iframe-title',
    severity: 'serious',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '4.1.2 (A) / 2.4.1 (A)',
      kwcag: '2.4.2 제목 제공 (프레임 제목)',
      eaa: 'EN 301 549 §9.4.1.2',
      ada: 'Unlabeled embedded frame',
      jis: '4.1.2 (A)'
    },
    title: {
      en: '<iframe> missing a descriptive title attribute',
      ko: '<iframe> 요소에 title 속성 누락'
    },
    impact: {
      en: 'Screen reader users cannot tell what embedded content an iframe contains.',
      ko: '스크린리더 사용자가 임베드된 프레임이 어떤 콘텐츠(지도·영상·결제 등)인지 알 수 없습니다.'
    },
    fix: {
      en: 'Add a concise title attribute describing the embedded content (e.g. title="YouTube product demo").',
      ko: '프레임 콘텐츠를 설명하는 간결한 title 속성(예: title="제품 데모 영상")을 추가하세요.'
    }
  },
  'table-headers': {
    id: 'table-headers',
    severity: 'moderate',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '1.3.1 (A)',
      kwcag: '1.3.1 표의 구성',
      eaa: 'EN 301 549 §9.1.3.1',
      ada: 'Data table missing header cells',
      jis: '1.3.1 (A)'
    },
    title: {
      en: 'Data <table> missing <th> header cells',
      ko: '데이터 표(<table>)에 제목 셀(<th>) 누락'
    },
    impact: {
      en: 'Screen readers cannot associate data cells with column or row headers.',
      ko: '스크린리더가 데이터 셀이 어떤 열/행 제목에 속하는지 읽어줄 수 없습니다.'
    },
    fix: {
      en: 'Use <th scope="col"> or <th scope="row"> for headers (or role="presentation" for layout tables).',
      ko: '제목 셀에 <th scope="col"> 또는 <th scope="row">를 사용하고, 표 제목(<caption>)을 함께 제공하세요.'
    }
  },
  'media-autoplay': {
    id: 'media-autoplay',
    severity: 'serious',
    role: 'designer',
    mode: 'both',
    legalRisk: 'medium',
    standards: {
      wcag: '1.4.2 (A)',
      kwcag: '1.4.2 자동 재생 금지',
      eaa: 'EN 301 549 §9.1.4.2',
      ada: 'Uncontrolled audio interferes with AT',
      jis: '1.4.2 (A)'
    },
    title: {
      en: 'Autoplaying <audio>/<video> without muted attribute',
      ko: '음소거(muted) 없는 자동 재생 미디어(<audio>/<video>)'
    },
    impact: {
      en: 'Unexpected audio talks over screen readers and makes navigation impossible.',
      ko: '예고 없는 자동 재생 소리가 스크린리더 음성과 겹쳐 탐색을 방해합니다.'
    },
    fix: {
      en: 'Remove autoplay or add muted alongside visible pause/stop controls.',
      ko: 'autoplay를 제거하거나 muted 속성과 명확한 정지/일시정지 컨트롤을 제공하세요.'
    }
  },
  'color-contrast': {
    id: 'color-contrast',
    severity: 'critical',
    role: 'designer',
    mode: 'browser',
    legalRisk: 'high',
    standards: {
      wcag: '1.4.3 (AA)',
      kwcag: '1.4.3 텍스트 콘텐츠의 명도 대비',
      eaa: 'EN 301 549 §9.1.4.3',
      ada: 'Top ADA litigation trigger (#2)',
      jis: '1.4.3 (AA)'
    },
    title: {
      en: 'Insufficient text color contrast (< 4.5:1 normal / < 3:1 large)',
      ko: '텍스트 명도 대비 부족 (일반 4.5:1 / 큰 텍스트 3:1 미만)'
    },
    impact: {
      en: 'Low-vision and color-blind users struggle to read low-contrast text.',
      ko: '저시력·색각이상 사용자와 밝은 야외 환경에서 텍스트를 읽기 어렵습니다.'
    },
    fix: {
      en: 'Darken foreground text or lighten background to meet >= 4.5:1 (>= 3:1 for >= 18pt or 14pt bold).',
      ko: '글자색과 배경색의 명도 대비를 일반 텍스트 4.5:1 이상(큰 텍스트 3:1 이상)으로 조정하세요.'
    }
  },
  'target-size': {
    id: 'target-size',
    severity: 'moderate',
    role: 'designer',
    mode: 'browser',
    legalRisk: 'medium',
    standards: {
      wcag: '2.5.8 (AA)',
      kwcag: '2.1.3 조작 가능 (컨트롤 크기)',
      eaa: 'EN 301 549 §9.2.5.8',
      ada: 'WCAG 2.2 touch target size',
      jis: '2.5.8 (AA)'
    },
    title: {
      en: 'Interactive target smaller than 24×24 CSS px',
      ko: '클릭/터치 컨트롤 크기가 24×24px 미만'
    },
    impact: {
      en: 'Users with motor impairments or on touchscreens frequently mis-tap tiny buttons/links.',
      ko: '손 떨림·운동 장애 사용자나 모바일 터치 환경에서 작은 버튼을 정확히 누르기 어렵습니다.'
    },
    fix: {
      en: 'Ensure interactive controls have at least 24×24 CSS px hit area (44×44px recommended on mobile).',
      ko: '버튼·아이콘 링크의 클릭 영역을 최소 24×24px(모바일 권장 44×44px) 이상으로 확보하세요.'
    }
  },
  'focus-outline-removed': {
    id: 'focus-outline-removed',
    severity: 'serious',
    role: 'designer',
    mode: 'browser',
    legalRisk: 'high',
    standards: {
      wcag: '2.4.7 (AA)',
      kwcag: '2.1.2 초점 이동과 표시',
      eaa: 'EN 301 549 §9.2.4.7',
      ada: 'Invisible keyboard focus indicator',
      jis: '2.4.7 (AA)'
    },
    title: {
      en: 'Focus outline suppressed without visible alternative',
      ko: '키보드 포커스 표시(outline)가 시각적 대안 없이 제거됨'
    },
    impact: {
      en: 'Keyboard users lose track of which control is currently focused.',
      ko: '키보드 사용자가 현재 어떤 버튼이나 링크에 초점이 있는지 알 수 없습니다.'
    },
    fix: {
      en: 'Replace outline: none with a high-contrast :focus-visible ring (e.g. 2px solid with offset).',
      ko: 'outline: none 대신 :focus-visible에 명확한 2px 이상 고대비 포커스 링을 제공하세요.'
    }
  }
};

export const MANUAL_CHECKLIST = [
  {
    id: 'manual-keyboard-flow',
    wcag: '2.1.1 / 2.1.2 (A)',
    kwcag: '2.1.1 키보드 사용 보장',
    en: 'Tab through the entire page: can every menu, dropdown, modal, and button be operated with Keyboard only without getting trapped?',
    ko: '마우스 없이 Tab/Shift+Tab/Enter/Esc만으로 전체 메뉴·드롭다운·모달을 조작하고 빠져나올 수 있는가?'
  },
  {
    id: 'manual-modal-focus',
    wcag: '2.4.3 (A)',
    kwcag: '2.1.2 초점 이동과 표시',
    en: 'When opening a modal/drawer, does focus move inside it, stay trapped while open, and return to the trigger button on close?',
    ko: '모달/드로어를 열 때 초점이 내부로 이동하고, 닫을 때 원래 트리거 버튼으로 초점이 복귀하는가?'
  },
  {
    id: 'manual-alt-context',
    wcag: '1.1.1 (A)',
    kwcag: '1.1.1 적절한 대체 텍스트 제공',
    en: 'Do complex charts, banners, and product images convey equivalent meaning in alt text or adjacent descriptions?',
    ko: '차트·배너·상품 이미지의 alt 텍스트가 시각 정보와 동등한 의미를 전달하는가?'
  },
  {
    id: 'manual-color-alone',
    wcag: '1.4.1 (A)',
    kwcag: '1.4.1 색에 무관한 콘텐츠 인식',
    en: 'Are errors, required fields, and status badges distinguishable without relying on color alone (icons/text/patterns)?',
    ko: '오류 표시, 필수 항목, 상태 배지가 색상뿐 아니라 아이콘·텍스트·패턴으로도 구분되는가?'
  },
  {
    id: 'manual-zoom-reflow',
    wcag: '1.4.10 (AA)',
    kwcag: '1.4.4 텍스트 크기 조정',
    en: 'At 200% zoom or 320px viewport width, does content reflow cleanly without horizontal scrolling or clipped text?',
    ko: '200% 확대 또는 320px 폭에서 가로 스크롤이나 텍스트 잘림 없이 자연스럽게 재배치되는가?'
  },
  {
    id: 'manual-captions-sr',
    wcag: '1.2.2 (A) / 4.1.3 (AA)',
    kwcag: '1.2.1 자막 제공',
    en: 'Do videos have accurate captions, and are dynamic toasts/errors announced via aria-live regions?',
    ko: '동영상에 정확한 자막이 제공되며, 토스트·폼 오류 메시지가 aria-live 영역으로 스크린리더에 전달되는가?'
  }
];

export function getRule(ruleId) {
  return RULES[ruleId] || null;
}

export function listRulesByStandard(standardId = 'wcag') {
  return Object.values(RULES).map((r) => ({
    id: r.id,
    severity: r.severity,
    role: r.role,
    mode: r.mode,
    legalRisk: r.legalRisk,
    standardRef: r.standards[standardId] || r.standards.wcag,
    standards: r.standards,
    title: r.title,
    fix: r.fix
  }));
}
