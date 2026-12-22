export const RULE_META = {
  "html-has-lang": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Missing or invalid <html> lang attribute",
      "ko": "<html> 요소의 lang 속성 누락 또는 잘못된 값"
    },
    "standards": {
      "wcag": "3.1.1 (A)",
      "kwcag": "3.1.1 기본 언어 표시",
      "eaa": "EN 301 549 §9.3.1.1",
      "ada": "Screen reader pronunciation failure",
      "jis": "3.1.1 (A)"
    }
  },
  "document-title": {
    "severity": "serious",
    "role": "content",
    "title": {
      "en": "Missing or empty <title> element",
      "ko": "문서 <title> 요소 누락 또는 비어 있음"
    },
    "standards": {
      "wcag": "2.4.2 (A)",
      "kwcag": "2.4.2 제목 제공",
      "eaa": "EN 301 549 §9.2.4.2",
      "ada": "Page identification failure",
      "jis": "2.4.2 (A)"
    }
  },
  "meta-viewport-zoom": {
    "severity": "critical",
    "role": "developer",
    "title": {
      "en": "Viewport meta disables pinch-to-zoom",
      "ko": "viewport 메타 태그가 화면 확대를 차단함"
    },
    "standards": {
      "wcag": "1.4.4 (AA)",
      "kwcag": "해당 없음 (WCAG 1.4.4 준용 권장)",
      "eaa": "EN 301 549 §9.1.4.4",
      "ada": "Low-vision magnification blocked",
      "jis": "1.4.4 (AA)"
    }
  },
  "meta-refresh-redirect": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Timed <meta http-equiv=\"refresh\"> auto-reloads or redirects page",
      "ko": "시간 지연 <meta http-equiv=\"refresh\"> 자동 새로고침/리다이렉트"
    },
    "standards": {
      "wcag": "2.2.1 (A) / 2.2.4 (AAA)",
      "kwcag": "2.2.1 응답시간 조절",
      "eaa": "EN 301 549 §9.2.2.1",
      "ada": "Unexpected timed refresh/redirect",
      "jis": "2.2.1 (A)"
    }
  },
  "img-alt": {
    "severity": "critical",
    "role": "content",
    "title": {
      "en": "Image missing alt attribute",
      "ko": "<img> 요소에 alt 속성 누락"
    },
    "standards": {
      "wcag": "1.1.1 (A)",
      "kwcag": "1.1.1 적절한 대체 텍스트 제공",
      "eaa": "EN 301 549 §9.1.1.1",
      "ada": "Top ADA litigation trigger (#1)",
      "jis": "1.1.1 (A)"
    }
  },
  "img-alt-suspicious": {
    "severity": "moderate",
    "role": "content",
    "title": {
      "en": "Image alt text looks like a filename or placeholder",
      "ko": "이미지 alt 속성이 파일명 또는 의미 없는 임시 문구임"
    },
    "standards": {
      "wcag": "1.1.1 (A)",
      "kwcag": "1.1.1 적절한 대체 텍스트 제공",
      "eaa": "EN 301 549 §9.1.1.1",
      "ada": "Non-descriptive alternative text",
      "jis": "1.1.1 (A)"
    }
  },
  "form-label": {
    "severity": "critical",
    "role": "developer",
    "title": {
      "en": "Form control missing an accessible label",
      "ko": "입력 서식(input/select/textarea)에 접근 가능한 레이블 누락"
    },
    "standards": {
      "wcag": "1.3.1 (A) / 3.3.2 (A)",
      "kwcag": "3.3.2 레이블 제공",
      "eaa": "EN 301 549 §9.3.3.2",
      "ada": "Top ADA litigation trigger (forms)",
      "jis": "3.3.2 (A)"
    }
  },
  "form-error-describedby": {
    "severity": "moderate",
    "role": "developer",
    "title": {
      "en": "Invalid form control (aria-invalid=\"true\") lacks aria-describedby / aria-errormessage",
      "ko": "오류 입력 서식(aria-invalid=\"true\")에 오류 설명(aria-describedby/aria-errormessage) 미연결"
    },
    "standards": {
      "wcag": "3.3.1 (A) / 4.1.2 (A)",
      "kwcag": "3.3.1 오류 정정",
      "eaa": "EN 301 549 §9.3.3.1",
      "ada": "Unlinked form error state",
      "jis": "3.3.1 (A)"
    }
  },
  "button-name": {
    "severity": "critical",
    "role": "developer",
    "title": {
      "en": "Button has no accessible name",
      "ko": "버튼(<button>)에 접근 가능한 이름 누락"
    },
    "standards": {
      "wcag": "4.1.2 (A)",
      "kwcag": "4.2.1 웹 애플리케이션 접근성 준수",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Top ADA litigation trigger (empty buttons)",
      "jis": "4.1.2 (A)"
    }
  },
  "link-name": {
    "severity": "critical",
    "role": "content",
    "title": {
      "en": "Link has no discernible text",
      "ko": "링크(<a>)에 식별 가능한 텍스트 누락"
    },
    "standards": {
      "wcag": "2.4.4 (A) / 4.1.2 (A)",
      "kwcag": "2.4.3 적절한 링크 텍스트",
      "eaa": "EN 301 549 §9.2.4.4",
      "ada": "Top ADA litigation trigger (empty links)",
      "jis": "2.4.4 (A)"
    }
  },
  "link-ambiguous": {
    "severity": "minor",
    "role": "content",
    "title": {
      "en": "Ambiguous link text (e.g., \"click here\", \"more\")",
      "ko": "모호한 링크 문구 (\"여기 클릭\", \"더보기\", \"자세히\")"
    },
    "standards": {
      "wcag": "2.4.4 (A)",
      "kwcag": "2.4.3 적절한 링크 텍스트",
      "eaa": "EN 301 549 §9.2.4.4",
      "ada": "Unclear link destination",
      "jis": "2.4.4 (A)"
    }
  },
  "landmark-main": {
    "severity": "moderate",
    "role": "developer",
    "title": {
      "en": "Document missing a <main> landmark",
      "ko": "페이지에 <main> 랜드마크 요소 누락"
    },
    "standards": {
      "wcag": "1.3.1 (A) / 2.4.1 (A)",
      "kwcag": "2.4.1 반복영역 건너뛰기",
      "eaa": "EN 301 549 §9.2.4.1",
      "ada": "Navigation landmark missing",
      "jis": "2.4.1 (A)"
    }
  },
  "skip-link": {
    "severity": "moderate",
    "role": "developer",
    "title": {
      "en": "No skip-to-content link found before navigation",
      "ko": "본문 바로가기(Skip Navigation) 링크 미확인"
    },
    "standards": {
      "wcag": "2.4.1 (A)",
      "kwcag": "2.4.1 반복영역 건너뛰기",
      "eaa": "EN 301 549 §9.2.4.1",
      "ada": "Keyboard bypass mechanism missing",
      "jis": "2.4.1 (A)"
    }
  },
  "heading-h1": {
    "severity": "moderate",
    "role": "content",
    "title": {
      "en": "Page missing a primary <h1> heading",
      "ko": "페이지에 대표 제목(<h1>) 누락"
    },
    "standards": {
      "wcag": "1.3.1 (A) / 2.4.6 (AA)",
      "kwcag": "2.4.2 제목 제공",
      "eaa": "EN 301 549 §9.2.4.6",
      "ada": "Document structure unclear",
      "jis": "2.4.6 (AA)"
    }
  },
  "heading-order": {
    "severity": "moderate",
    "role": "content",
    "title": {
      "en": "Heading levels skip sequentially (e.g. <h1> to <h3>)",
      "ko": "헤딩 계층이 단계를 건너뜀 (예: <h1> 다음 <h3>)"
    },
    "standards": {
      "wcag": "1.3.1 (A)",
      "kwcag": "1.3.2 콘텐츠의 선형구조",
      "eaa": "EN 301 549 §9.1.3.1",
      "ada": "Heading hierarchy skipped",
      "jis": "1.3.1 (A)"
    }
  },
  "tabindex-positive": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Positive tabindex (> 0) disrupts natural focus order",
      "ko": "양수 tabindex(> 0) 사용으로 자연스러운 초점 순서가 깨짐"
    },
    "standards": {
      "wcag": "2.4.3 (A)",
      "kwcag": "2.1.2 초점 이동과 표시",
      "eaa": "EN 301 549 §9.2.4.3",
      "ada": "Broken keyboard focus order",
      "jis": "2.4.3 (A)"
    }
  },
  "aria-hidden-focus": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Focusable element inside aria-hidden=\"true\"",
      "ko": "aria-hidden=\"true\" 영역 내부에 포커스 가능한 요소 존재"
    },
    "standards": {
      "wcag": "4.1.2 (A) / 1.3.1 (A)",
      "kwcag": "4.2.1 웹 애플리케이션 접근성 준수",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Focusable element hidden from AT",
      "jis": "4.1.2 (A)"
    }
  },
  "aria-valid-role": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Invalid or misspelled WAI-ARIA role attribute",
      "ko": "유효하지 않거나 오타가 있는 WAI-ARIA role 속성"
    },
    "standards": {
      "wcag": "4.1.2 (A)",
      "kwcag": "4.2.1 웹 애플리케이션 접근성 준수",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Invalid ARIA role breaks AT semantics",
      "jis": "4.1.2 (A)"
    }
  },
  "dialog-accessible": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "Dialog/modal missing accessible name (aria-label / aria-labelledby)",
      "ko": "대화상자(<dialog> / role=\"dialog\")에 접근 가능한 이름 누락"
    },
    "standards": {
      "wcag": "4.1.2 (A) / 2.4.3 (A)",
      "kwcag": "2.1.2 초점 이동과 표시",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Inaccessible modal dialog",
      "jis": "4.1.2 (A)"
    }
  },
  "duplicate-id": {
    "severity": "moderate",
    "role": "developer",
    "title": {
      "en": "Duplicate id attribute values in DOM",
      "ko": "문서 내 중복된 id 속성 존재"
    },
    "standards": {
      "wcag": "4.1.2 (A) / 1.3.1 (A)",
      "kwcag": "4.1.1 마크업 오류 방지",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Broken ARIA/label references",
      "jis": "4.1.2 (A)"
    }
  },
  "iframe-title": {
    "severity": "serious",
    "role": "developer",
    "title": {
      "en": "<iframe> missing a descriptive title attribute",
      "ko": "<iframe> 요소에 title 속성 누락"
    },
    "standards": {
      "wcag": "4.1.2 (A) / 2.4.1 (A)",
      "kwcag": "2.4.2 제목 제공 (프레임 제목)",
      "eaa": "EN 301 549 §9.4.1.2",
      "ada": "Unlabeled embedded frame",
      "jis": "4.1.2 (A)"
    }
  },
  "table-headers": {
    "severity": "moderate",
    "role": "developer",
    "title": {
      "en": "Data <table> missing <th> header cells",
      "ko": "데이터 표(<table>)에 제목 셀(<th>) 누락"
    },
    "standards": {
      "wcag": "1.3.1 (A)",
      "kwcag": "1.3.1 표의 구성",
      "eaa": "EN 301 549 §9.1.3.1",
      "ada": "Data table missing header cells",
      "jis": "1.3.1 (A)"
    }
  },
  "media-autoplay": {
    "severity": "serious",
    "role": "designer",
    "title": {
      "en": "Autoplaying <audio>/<video> without muted attribute",
      "ko": "음소거(muted) 없는 자동 재생 미디어(<audio>/<video>)"
    },
    "standards": {
      "wcag": "1.4.2 (A)",
      "kwcag": "1.4.2 자동 재생 금지",
      "eaa": "EN 301 549 §9.1.4.2",
      "ada": "Uncontrolled audio interferes with AT",
      "jis": "1.4.2 (A)"
    }
  },
  "color-contrast": {
    "severity": "critical",
    "role": "designer",
    "title": {
      "en": "Insufficient text color contrast (< 4.5:1 normal / < 3:1 large)",
      "ko": "텍스트 명도 대비 부족 (일반 4.5:1 / 큰 텍스트 3:1 미만)"
    },
    "standards": {
      "wcag": "1.4.3 (AA)",
      "kwcag": "1.4.3 텍스트 콘텐츠의 명도 대비",
      "eaa": "EN 301 549 §9.1.4.3",
      "ada": "Top ADA litigation trigger (#2)",
      "jis": "1.4.3 (AA)"
    }
  },
  "target-size": {
    "severity": "moderate",
    "role": "designer",
    "title": {
      "en": "Interactive target smaller than 24×24 CSS px",
      "ko": "클릭/터치 컨트롤 크기가 24×24px 미만"
    },
    "standards": {
      "wcag": "2.5.8 (AA)",
      "kwcag": "2.1.3 조작 가능",
      "eaa": "EN 301 549 V4.1.1 §9.2.5.8 (not in V3.2.1)",
      "ada": "WCAG 2.2 touch target size",
      "jis": "Not in JIS X 8341-3:2016 (WCAG 2.2 draft)"
    }
  },
  "focus-outline-removed": {
    "severity": "serious",
    "role": "designer",
    "title": {
      "en": "Focus outline suppressed without visible alternative",
      "ko": "키보드 포커스 표시(outline)가 시각적 대안 없이 제거됨"
    },
    "standards": {
      "wcag": "2.4.7 (AA)",
      "kwcag": "2.1.2 초점 이동과 표시",
      "eaa": "EN 301 549 §9.2.4.7",
      "ada": "Invisible keyboard focus indicator",
      "jis": "2.4.7 (AA)"
    }
  }
};
export const WEIGHT = {
  "critical": 14,
  "serious": 8,
  "moderate": 4,
  "minor": 2
};
