export const SUPPORTED_LANGS = ['en', 'ko', 'ja', 'zh', 'es'];

export function normalizeLang(raw) {
  const code = String(raw || 'en').toLowerCase().slice(0, 2);
  return SUPPORTED_LANGS.includes(code) ? code : 'en';
}

export function pickText(map, lang = 'en') {
  if (!map || typeof map !== 'object') return String(map || '');
  const l = normalizeLang(lang);
  return map[l] || map.en || Object.values(map)[0] || '';
}

export const STANDARDS = {
  wcag: {
    id: 'wcag',
    name: {
      en: 'WCAG 2.2 (AA)',
      ko: 'WCAG 2.2 (AA)',
      ja: 'WCAG 2.2 (AA)',
      zh: 'WCAG 2.2 (AA)',
      es: 'WCAG 2.2 (AA)'
    },
    region: { en: 'Global (W3C)', ko: '글로벌 (W3C)', ja: 'グローバル (W3C)', zh: '全球 (W3C)', es: 'Global (W3C)' },
    url: 'https://www.w3.org/TR/WCAG22/'
  },
  kwcag: {
    id: 'kwcag',
    name: {
      en: 'KWCAG 2.2',
      ko: 'KWCAG 2.2 (한국형 웹 접근성 지침)',
      ja: 'KWCAG 2.2 (韓国ガイドライン)',
      zh: 'KWCAG 2.2 (韩国无障碍标准)',
      es: 'KWCAG 2.2 (Corea)'
    },
    region: { en: 'South Korea', ko: '대한민국', ja: '韓国', zh: '韩国', es: 'Corea del Sur' },
    url: 'https://www.wah.or.kr/'
  },
  eaa: {
    id: 'eaa',
    name: {
      en: 'EAA (EN 301 549)',
      ko: 'EAA (유럽 접근성법 / EN 301 549)',
      ja: 'EAA (欧州アクセシビリティ法)',
      zh: 'EAA (欧洲无障碍法案)',
      es: 'EAA (Acta Europea de Accesibilidad)'
    },
    region: { en: 'European Union', ko: '유럽연합 (EU)', ja: '欧州連合 (EU)', zh: '欧盟 (EU)', es: 'Unión Europea' },
    url: 'https://eur-lex.europa.eu/eli/dir/2019/882/oj'
  },
  ada: {
    id: 'ada',
    name: {
      en: 'ADA Title II / III',
      ko: '미국 ADA (장애인법)',
      ja: '米国 ADA (障害を持つアメリカ人法)',
      zh: '美国 ADA (残疾人法案)',
      es: 'ADA Título II / III (EE. UU.)'
    },
    region: { en: 'United States', ko: '미국', ja: '米国', zh: '美国', es: 'Estados Unidos' },
    url: 'https://www.ada.gov/resources/web-guidance/'
  },
  jis: {
    id: 'jis',
    name: {
      en: 'JIS X 8341-3:2016',
      ko: 'JIS X 8341-3 (일본 웹 접근성 규격)',
      ja: 'JIS X 8341-3:2016 (日本規格)',
      zh: 'JIS X 8341-3 (日本无障碍标准)',
      es: 'JIS X 8341-3 (Japón)'
    },
    region: { en: 'Japan', ko: '일본', ja: '日本', zh: '日本', es: 'Japón' },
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
    standards: { wcag: '3.1.1 (A)', kwcag: '3.1.1 기본 언어 표시', eaa: 'EN 301 549 §9.3.1.1', ada: 'Screen reader pronunciation failure', jis: '3.1.1 (A)' },
    title: {
      en: 'Missing or invalid <html> lang attribute',
      ko: '<html> 요소의 lang 속성 누락 또는 잘못된 값',
      ja: '<html> 要素の lang 属性が未設定または不正',
      zh: '<html> 元素缺少有效的 lang 属性',
      es: 'Falta o es inválido el atributo lang en <html>'
    },
    impact: {
      en: 'Screen readers cannot select the right voice/pronunciation profile for the page.',
      ko: '스크린리더가 페이지 기본 언어를 인식하지 못해 잘못된 발음으로 읽습니다.',
      ja: 'スクリーンリーダーが適切な読み上げ言語を選択できません。',
      zh: '屏幕阅读器无法为页面选择正确的语音和发音配置。',
      es: 'Los lectores de pantalla no pueden elegir el perfil de voz adecuado.'
    },
    fix: {
      en: 'Add a valid BCP 47 language code to the root element, e.g. <html lang="en"> or <html lang="ko">.',
      ko: '루트 요소에 유효한 BCP 47 언어 코드를 지정하세요. 예: <html lang="ko"> 또는 <html lang="en">.',
      ja: 'ルート要素に有効な BCP 47 言語コードを設定してください（例: <html lang="ja">）。',
      zh: '在根元素上添加有效的 BCP 47 语言代码，例如 <html lang="zh">。',
      es: 'Agregue un código BCP 47 válido al elemento raíz, p. ej. <html lang="es">.'
    }
  },
  'document-title': {
    id: 'document-title',
    severity: 'serious',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '2.4.2 (A)', kwcag: '2.4.2 제목 제공', eaa: 'EN 301 549 §9.2.4.2', ada: 'Page identification failure', jis: '2.4.2 (A)' },
    title: {
      en: 'Missing or empty <title> element',
      ko: '문서 <title> 요소 누락 또는 비어 있음',
      ja: '文書タイトル (<title>) が未設定または空',
      zh: '缺少或为空的 <title> 元素',
      es: 'Falta o está vacío el elemento <title>'
    },
    impact: {
      en: 'Users relying on screen readers or browser tabs cannot identify the page purpose.',
      ko: '스크린리더 사용자와 탭 탐색 사용자가 현재 페이지의 목적을 파악할 수 없습니다.',
      ja: 'スクリーンリーダーやタブ移動で現在のページ目的を判別できません。',
      zh: '依赖屏幕阅读器或浏览器标签页的用户无法识别页面主题。',
      es: 'Los usuarios de lectores de pantalla o pestañas no pueden identificar la página.'
    },
    fix: {
      en: 'Provide a concise, unique <title> inside <head> describing the current page.',
      ko: '<head> 안에 현재 페이지의 핵심 주제를 설명하는 고유한 <title>을 작성하세요.',
      ja: '<head> 内にページの主題を表す簡潔で一意な <title> を記述してください。',
      zh: '在 <head> 中提供简明且唯一的 <title> 描述当前页面。',
      es: 'Incluya un <title> conciso y único dentro de <head>.'
    }
  },
  'meta-viewport-zoom': {
    id: 'meta-viewport-zoom',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '1.4.4 (AA)', kwcag: '해당 없음 (WCAG 1.4.4 준용 권장)', eaa: 'EN 301 549 §9.1.4.4', ada: 'Low-vision magnification blocked', jis: '1.4.4 (AA)' },
    title: {
      en: 'Viewport meta disables pinch-to-zoom',
      ko: 'viewport 메타 태그가 화면 확대를 차단함',
      ja: 'viewport メタタグがピンチ拡大を無効化している',
      zh: 'viewport 元标签禁用了页面缩放',
      es: 'La etiqueta viewport bloquea el zoom'
    },
    impact: {
      en: 'Low-vision mobile users cannot zoom in when user-scalable=no or maximum-scale < 2 is set.',
      ko: 'user-scalable=no 또는 maximum-scale < 2 설정은 저시력 모바일 사용자의 화면 확대를 막습니다.',
      ja: '弱視のモバイルユーザーが画面を拡大して読むことができません。',
      zh: '低视力移动用户无法放大页面内容。',
      es: 'Impide a usuarios con baja visión ampliar el contenido en móviles.'
    },
    fix: {
      en: 'Remove user-scalable=no and ensure maximum-scale is omitted or >= 5.',
      ko: 'user-scalable=no를 제거하고 maximum-scale 제한을 없애거나 5 이상으로 설정하세요.',
      ja: 'user-scalable=no を削除し、maximum-scale 制限を外すか 5 以上にしてください。',
      zh: '移除 user-scalable=no，并删除 maximum-scale 限制或将其设为 >= 5。',
      es: 'Elimine user-scalable=no y omita maximum-scale o fíjelo en >= 5.'
    }
  },
  'meta-refresh-redirect': {
    id: 'meta-refresh-redirect',
    severity: 'serious',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '2.2.1 (A) / 2.2.4 (AAA)', kwcag: '2.2.1 응답시간 조절', eaa: 'EN 301 549 §9.2.2.1', ada: 'Unexpected timed refresh/redirect', jis: '2.2.1 (A)' },
    title: {
      en: 'Timed <meta http-equiv="refresh"> auto-reloads or redirects page',
      ko: '시간 지연 <meta http-equiv="refresh"> 자동 새로고침/리다이렉트',
      ja: '時間指定の <meta http-equiv="refresh"> による自動更新・リダイレクト',
      zh: '使用定时 <meta http-equiv="refresh"> 自动刷新或跳转',
      es: '<meta http-equiv="refresh"> recarga o redirige automáticamente'
    },
    impact: {
      en: 'Unexpected refreshes reset screen reader focus and interrupt users who need more reading time.',
      ko: '예고 없는 자동 새로고침은 스크린리더 초점을 초기화하고 읽기 시간이 필요한 사용자를 방해합니다.',
      ja: '意図しない再読み込みでフォーカスが失われ、閲覧が中断されます。',
      zh: '意外的自动刷新会重置屏幕阅读器焦点并打断阅读。',
      es: 'Las recargas automáticas reinician el foco del lector de pantalla.'
    },
    fix: {
      en: 'Use HTTP 301/302 server redirects instead of timed meta refresh, or provide user-controlled refresh.',
      ko: 'meta refresh 대신 서버 HTTP 301/302 리다이렉트를 사용하거나 사용자 제어 새로고침을 제공하세요.',
      ja: 'サーバー側の HTTP リダイレクトを使うか、ユーザーが制御できる更新手段を提供してください。',
      zh: '请改用服务端 HTTP 301/302 重定向，或提供用户可控的刷新操作。',
      es: 'Use redirecciones HTTP 301/302 del servidor o permita control al usuario.'
    }
  },
  'img-alt': {
    id: 'img-alt',
    severity: 'critical',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '1.1.1 (A)', kwcag: '1.1.1 적절한 대체 텍스트 제공', eaa: 'EN 301 549 §9.1.1.1', ada: 'Top ADA litigation trigger (#1)', jis: '1.1.1 (A)' },
    title: {
      en: 'Image missing alt attribute',
      ko: '<img> 요소에 alt 속성 누락',
      ja: '<img> 要素に alt 属性がない',
      zh: '<img> 元素缺少 alt 属性',
      es: 'Imagen sin atributo alt'
    },
    impact: {
      en: 'Screen readers announce raw file paths or skip meaningful visual information.',
      ko: '스크린리더가 파일명을 그대로 읽거나 핵심 시각 정보를 전달하지 못합니다.',
      ja: 'スクリーンリーダーがファイル名を読み上げるか、画像情報を伝えられません。',
      zh: '屏幕阅读器会朗读原始文件名或跳过关键视觉信息。',
      es: 'Los lectores de pantalla anuncian rutas de archivo u omiten información visual.'
    },
    fix: {
      en: 'Add meaningful alt text describing the image purpose, or alt="" for purely decorative images.',
      ko: '이미지의 핵심 의미를 담은 alt 텍스트를 추가하고, 순수 장식용 이미지는 alt=""로 명시하세요.',
      ja: '画像の目的を説明する alt テキストを設定し、装飾画像には alt="" を指定してください。',
      zh: '添加描述图片核心信息的 alt 文本；纯装饰性图片请设置 alt=""。',
      es: 'Añada un texto alt descriptivo o alt="" si la imagen es puramente decorativa.'
    }
  },
  'img-alt-suspicious': {
    id: 'img-alt-suspicious',
    severity: 'moderate',
    role: 'content',
    mode: 'both',
    legalRisk: 'medium',
    standards: { wcag: '1.1.1 (A)', kwcag: '1.1.1 적절한 대체 텍스트 제공', eaa: 'EN 301 549 §9.1.1.1', ada: 'Non-descriptive alternative text', jis: '1.1.1 (A)' },
    title: {
      en: 'Image alt text looks like a filename or placeholder',
      ko: '이미지 alt 속성이 파일명 또는 의미 없는 임시 문구임',
      ja: 'alt テキストがファイル名またはプレースホルダーになっている',
      zh: '图片 alt 文本疑似文件名或占位符',
      es: 'El texto alt parece un nombre de archivo o marcador genérico'
    },
    impact: {
      en: 'Placeholder alt values like "IMG_0123.png" or "image" provide no useful context.',
      ko: '"IMG_0123.png", "image", "사진" 같은 값은 시각장애 사용자에게 아무 정보를 주지 못합니다.',
      ja: 'ファイル名や「画像」だけでは視覚障害者に有用な情報が伝わりません。',
      zh: '类似 "IMG_0123.png" 或 "image" 的替代文本无法提供有效上下文。',
      es: 'Textos como "IMG_0123.png" o "image" no aportan contexto útil.'
    },
    fix: {
      en: 'Replace filename/placeholder alt text with a concise description of what the image conveys.',
      ko: '파일명·임시 문구 대신 이미지가 전달하는 정보와 맥락을 간결하게 설명하세요.',
      ja: 'ファイル名や仮文言を、画像が伝える内容の簡潔な説明に置き換えてください。',
      zh: '将文件名或占位符替换为简明描述图片含义的文本。',
      es: 'Reemplace el marcador por una descripción concisa del contenido visual.'
    }
  },
  'form-label': {
    id: 'form-label',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '1.3.1 (A) / 3.3.2 (A)', kwcag: '3.3.2 레이블 제공', eaa: 'EN 301 549 §9.3.3.2', ada: 'Top ADA litigation trigger (forms)', jis: '3.3.2 (A)' },
    title: {
      en: 'Form control missing an accessible label',
      ko: '입력 서식(input/select/textarea)에 접근 가능한 레이블 누락',
      ja: 'フォーム要素にアクセス可能なラベルがない',
      zh: '表单控件缺少可访问的标签 (label)',
      es: 'Control de formulario sin etiqueta accesible'
    },
    impact: {
      en: 'Assistive tech users cannot tell what data to enter into unlabeled form fields.',
      ko: '보조공학 사용자가 해당 입력란에 어떤 정보를 입력해야 하는지 알 수 없습니다.',
      ja: '支援技術ユーザーは何を入力すべき欄か判別できません。',
      zh: '辅助技术用户无法判断该输入框需要填写什么内容。',
      es: 'Los usuarios de tecnología asistiva no saben qué dato ingresar.'
    },
    fix: {
      en: 'Associate a visible <label for="id"> element, wrap the control in <label>, or provide aria-label / aria-labelledby.',
      ko: '<label for="id">로 명시적으로 연결하거나 <label>로 감싸고, 시각적 레이블이 불가능하면 aria-label/aria-labelledby를 지정하세요.',
      ja: '<label for="id"> で関連付けるか、aria-label / aria-labelledby を指定してください。',
      zh: '使用 <label for="id"> 关联、用 <label> 包裹，或提供 aria-label / aria-labelledby。',
      es: 'Asocie un <label for="id">, envuelva el control o añada aria-label.'
    }
  },
  'form-error-describedby': {
    id: 'form-error-describedby',
    severity: 'moderate',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '3.3.1 (A) / 4.1.2 (A)', kwcag: '3.3.1 오류 정정', eaa: 'EN 301 549 §9.3.3.1', ada: 'Unlinked form error state', jis: '3.3.1 (A)' },
    title: {
      en: 'Invalid form control (aria-invalid="true") lacks aria-describedby / aria-errormessage',
      ko: '오류 입력 서식(aria-invalid="true")에 오류 설명(aria-describedby/aria-errormessage) 미연결',
      ja: 'aria-invalid="true" の入力欄にエラー説明が関連付けられていない',
      zh: '无效表单控件 (aria-invalid="true") 未关联错误说明',
      es: 'Control con aria-invalid="true" sin aria-describedby ni aria-errormessage'
    },
    impact: {
      en: 'Screen readers announce "invalid" without telling the user why the input failed or how to fix it.',
      ko: '스크린리더가 "잘못됨"만 읽고 왜 오류인지, 어떻게 고쳐야 하는지 안내하지 못합니다.',
      ja: 'エラー原因や修正方法がスクリーンリーダーに読み上げられません。',
      zh: '屏幕阅读器仅提示无效，却无法告知用户具体错误原因和修正方式。',
      es: 'El lector anuncia error pero no explica la causa ni cómo corregirlo.'
    },
    fix: {
      en: 'Link the error message element via aria-describedby="error-id" or aria-errormessage="error-id".',
      ko: '오류 메시지 요소의 id를 aria-describedby 또는 aria-errormessage로 연결하세요.',
      ja: 'エラーメッセージ要素の ID を aria-describedby または aria-errormessage で紐づけてください。',
      zh: '通过 aria-describedby 或 aria-errormessage 关联错误提示元素 ID。',
      es: 'Vincule el mensaje de error con aria-describedby o aria-errormessage.'
    }
  },
  'button-name': {
    id: 'button-name',
    severity: 'critical',
    role: 'developer',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '4.1.2 (A)', kwcag: '4.2.1 웹 애플리케이션 접근성 준수', eaa: 'EN 301 549 §9.4.1.2', ada: 'Top ADA litigation trigger (empty buttons)', jis: '4.1.2 (A)' },
    title: {
      en: 'Button has no accessible name',
      ko: '버튼(<button>)에 접근 가능한 이름 누락',
      ja: 'ボタン (<button>) にアクセス可能な名前がない',
      zh: '按钮 (<button>) 缺少可访问名称',
      es: 'Botón sin nombre accesible'
    },
    impact: {
      en: 'Icon-only buttons without text or aria-label are announced simply as "button".',
      ko: '아이콘만 있고 텍스트나 aria-label이 없는 버튼은 스크린리더에서 "버튼"으로만 읽힙니다.',
      ja: 'アイコンのみのボタンは「ボタン」としか読み上げられません。',
      zh: '仅包含图标的按钮会被屏幕阅读器仅朗读为“按钮”。',
      es: 'Los botones solo con ícono se anuncian simplemente como "botón".'
    },
    fix: {
      en: 'Add visible text, an sr-only span, or an explicit aria-label (e.g. aria-label="Close modal").',
      ko: '버튼 내부 텍스트, sr-only 텍스트, 또는 명확한 aria-label(예: aria-label="닫기")을 추가하세요.',
      ja: '可視テキスト、sr-only テキスト、または明確な aria-label を追加してください。',
      zh: '添加可见文本、sr-only 文本或明确的 aria-label（如 aria-label="关闭"）。',
      es: 'Agregue texto visible, un span sr-only o un aria-label explícito.'
    }
  },
  'link-name': {
    id: 'link-name',
    severity: 'critical',
    role: 'content',
    mode: 'both',
    legalRisk: 'high',
    standards: { wcag: '2.4.4 (A) / 4.1.2 (A)', kwcag: '2.4.3 적절한 링크 텍스트', eaa: 'EN 301 549 §9.2.4.4', ada: 'Top ADA litigation trigger (empty links)', jis: '2.4.4 (A)' },
    title: {
      en: 'Link has no discernible text',
      ko: '링크(<a>)에 식별 가능한 텍스트 누락',
      ja: 'リンク (<a>) に識別可能なテキストがない',
      zh: '链接 (<a>) 缺少可识别文本',
      es: 'Enlace sin texto discernible'
    },
    impact: {
      en: 'Empty icon or image links cannot be understood when navigating link lists.',
      ko: '텍스트나 대체 텍스트가 없는 링크는 링크 목록 탐색 시 목적지를 알 수 없습니다.',
      ja: 'テキストのないリンクはリンク一覧ナビゲーションで遷移先が分かりません。',
      zh: '空图标或图片链接在链接列表中无法辨别去向。',
      es: 'Los enlaces vacíos no permiten saber su destino al navegar por enlaces.'
    },
    fix: {
      en: 'Provide descriptive link text, image alt text inside the link, or aria-label.',
      ko: '링크 목적을 알 수 있는 텍스트, 내부 이미지의 alt, 또는 aria-label을 제공하세요.',
      ja: '遷移先が分かるリンクテキスト、内部画像の alt、または aria-label を設定してください。',
      zh: '提供描述性链接文本、内部图片的 alt 或 aria-label。',
      es: 'Proporcione texto descriptivo, alt en la imagen interna o aria-label.'
    }
  },
  'link-ambiguous': {
    id: 'link-ambiguous',
    severity: 'minor',
    role: 'content',
    mode: 'static',
    legalRisk: 'low',
    standards: { wcag: '2.4.4 (A)', kwcag: '2.4.3 적절한 링크 텍스트', eaa: 'EN 301 549 §9.2.4.4', ada: 'Unclear link destination', jis: '2.4.4 (A)' },
    title: {
      en: 'Ambiguous link text (e.g., "click here", "more")',
      ko: '모호한 링크 문구 ("여기 클릭", "더보기", "자세히")',
      ja: '曖昧なリンクテキスト（「こちら」「詳細」など）',
      zh: '含义模糊的链接文本（如“点击这里”“更多”）',
      es: 'Texto de enlace ambiguo (p. ej. "haz clic aquí", "más")'
    },
    impact: {
      en: 'Screen reader users navigating by links hear repeated "Read more" with no context.',
      ko: '링크 목록만 모아 탐색할 때 "더보기"가 반복되어 어디로 이동하는지 알기 어렵습니다.',
      ja: 'リンク一覧で「詳細」が連続し、移動先を判断できません。',
      zh: '屏幕阅读器按链接导航时只听到重复的“了解更多”，缺乏上下文。',
      es: 'Al listar enlaces se repite "Leer más" sin contexto.'
    },
    fix: {
      en: 'Use specific text or add aria-label (e.g., "Read pricing details" instead of "More").',
      ko: '"더보기" 대신 "요금제 자세히 보기"처럼 구체적으로 쓰거나 aria-label로 대상을 보충하세요.',
      ja: '「料金詳細を見る」など具体的な文言にするか、aria-label で補足してください。',
      zh: '改用具体描述（如“查看定价详情”）或通过 aria-label 补充说明。',
      es: 'Use texto específico o añada aria-label con el destino exacto.'
    }
  },
  'landmark-main': {
    id: 'landmark-main',
    severity: 'moderate',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: { wcag: '1.3.1 (A) / 2.4.1 (A)', kwcag: '2.4.1 반복영역 건너뛰기', eaa: 'EN 301 549 §9.2.4.1', ada: 'Navigation landmark missing', jis: '2.4.1 (A)' },
    title: {
      en: 'Document missing a <main> landmark',
      ko: '페이지에 <main> 랜드마크 요소 누락',
      ja: 'ページに <main> ランドマークがない',
      zh: '页面缺少 <main> 地标元素',
      es: 'El documento no tiene un landmark <main>'
    },
    impact: {
      en: 'Keyboard and screen reader users cannot jump directly to primary content.',
      ko: '스크린리더 사용자가 반복 메뉴를 건너뛰고 본문으로 바로 이동하기 어렵습니다.',
      ja: 'スクリーンリーダーでメインコンテンツへ直接ジャンプできません。',
      zh: '键盘和屏幕阅读器用户无法直接跳转到主要内容区域。',
      es: 'Impide saltar directamente al contenido principal.'
    },
    fix: {
      en: 'Wrap the primary page content in a single <main> element (or role="main").',
      ko: '페이지의 핵심 본문 영역을 하나의 <main> 요소(또는 role="main")로 감싸세요.',
      ja: '主要コンテンツを 1 つの <main> 要素（または role="main"）で囲んでください。',
      zh: '使用唯一的 <main> 元素（或 role="main"）包裹主要内容。',
      es: 'Envuelva el contenido principal en un único elemento <main>.'
    }
  },
  'skip-link': {
    id: 'skip-link',
    severity: 'moderate',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '2.4.1 (A)', kwcag: '2.4.1 반복영역 건너뛰기', eaa: 'EN 301 549 §9.2.4.1', ada: 'Keyboard bypass mechanism missing', jis: '2.4.1 (A)' },
    title: {
      en: 'No skip-to-content link found before navigation',
      ko: '본문 바로가기(Skip Navigation) 링크 미확인',
      ja: 'ナビゲーション前にスキップリンクが見つからない',
      zh: '导航前缺少“跳至主内容”链接',
      es: 'No se encontró enlace "Saltar al contenido" antes de la navegación'
    },
    impact: {
      en: 'Keyboard-only users must Tab through every header link on every page load.',
      ko: '키보드 전용 사용자가 페이지마다 상단 메뉴 전체를 Tab으로 지나가야 합니다.',
      ja: 'キーボードユーザーがページごとに全メニューを Tab で通過する必要があります。',
      zh: '纯键盘用户在每次打开页面时都必须按 Tab 穿过所有顶部导航链接。',
      es: 'Los usuarios de teclado deben tabular todo el menú en cada página.'
    },
    fix: {
      en: 'Place an anchor like <a href="#main" class="skip-link">Skip to main content</a> as the first focusable element.',
      ko: '문서 최상단에 <a href="#main">본문 바로가기</a> 링크를 배치하고 포커스 시 화면에 표시하세요.',
      ja: 'ページ先頭に <a href="#main">本文へスキップ</a> リンクを配置してください。',
      zh: '在页面顶部放置 <a href="#main">跳至主要内容</a> 并在获得焦点时显示。',
      es: 'Coloque <a href="#main">Saltar al contenido</a> como primer elemento enfocable.'
    }
  },
  'heading-h1': {
    id: 'heading-h1',
    severity: 'moderate',
    role: 'content',
    mode: 'both',
    legalRisk: 'medium',
    standards: { wcag: '1.3.1 (A) / 2.4.6 (AA)', kwcag: '2.4.2 제목 제공', eaa: 'EN 301 549 §9.2.4.6', ada: 'Document structure unclear', jis: '2.4.6 (AA)' },
    title: {
      en: 'Page missing a primary <h1> heading',
      ko: '페이지에 대표 제목(<h1>) 누락',
      ja: 'ページに主要見出し (<h1>) がない',
      zh: '页面缺少主标题 (<h1>)',
      es: 'La página no tiene un encabezado principal <h1>'
    },
    impact: {
      en: 'Screen reader users frequently jump straight to <h1> to orient themselves.',
      ko: '스크린리더 사용자는 페이지 진입 후 <h1>으로 이동해 주제를 파악합니다.',
      ja: 'スクリーンリーダーユーザーは <h1> でページの主題を把握します。',
      zh: '屏幕阅读器用户通常直接跳转到 <h1> 来定位页面主题。',
      es: 'Los usuarios de lectores de pantalla saltan al <h1> para orientarse.'
    },
    fix: {
      en: 'Include one clear <h1> heading that summarizes the main content of the page.',
      ko: '페이지 본문의 핵심 주제를 나타내는 <h1> 제목을 1개 배치하세요.',
      ja: 'ページの主題を示す明確な <h1> 見出しを 1 つ配置してください。',
      zh: '在页面中添加一个清晰概括核心主题的 <h1> 标题。',
      es: 'Incluya un encabezado <h1> claro que resuma el contenido principal.'
    }
  },
  'heading-order': {
    id: 'heading-order',
    severity: 'moderate',
    role: 'content',
    mode: 'static',
    legalRisk: 'low',
    standards: { wcag: '1.3.1 (A)', kwcag: '1.3.2 콘텐츠의 선형구조', eaa: 'EN 301 549 §9.1.3.1', ada: 'Heading hierarchy skipped', jis: '1.3.1 (A)' },
    title: {
      en: 'Heading levels skip sequentially (e.g. <h1> to <h3>)',
      ko: '헤딩 계층이 단계를 건너뜀 (예: <h1> 다음 <h3>)',
      ja: '見出しレベルが段階を飛ばしている（例: h1 の次に h3）',
      zh: '标题层级跳跃（例如从 <h1> 直接跳到 <h3>）',
      es: 'Los niveles de encabezado saltan pasos (ej. <h1> a <h3>)'
    },
    impact: {
      en: 'Skipped heading levels confuse assistive technology outline navigation.',
      ko: '제목 단계를 건너뛰면 스크린리더 문서 개요 탐색 시 구조가 끊겨 보입니다.',
      ja: '見出し階層が飛ぶと文書構造の理解が難しくなります。',
      zh: '跳级标题会扰乱屏幕阅读器的文档大纲导航。',
      es: 'Saltar niveles confunde la navegación por esquema del documento.'
    },
    fix: {
      en: 'Keep heading levels sequential (h1 -> h2 -> h3) and style visual size with CSS instead.',
      ko: 'h1 -> h2 -> h3 순서를 지키고, 글자 크기는 태그가 아니라 CSS 클래스로 조절하세요.',
      ja: 'h1 -> h2 -> h3 の順序を守り、見た目のサイズは CSS で調整してください。',
      zh: '保持 h1 -> h2 -> h3 顺序，使用 CSS 控制字号而非跳过标签层级。',
      es: 'Mantenga la secuencia h1 -> h2 -> h3 y ajuste el tamaño visual con CSS.'
    }
  },
  'tabindex-positive': {
    id: 'tabindex-positive',
    severity: 'serious',
    role: 'developer',
    mode: 'both',
    legalRisk: 'medium',
    standards: { wcag: '2.4.3 (A)', kwcag: '2.1.2 초점 이동과 표시', eaa: 'EN 301 549 §9.2.4.3', ada: 'Broken keyboard focus order', jis: '2.4.3 (A)' },
    title: {
      en: 'Positive tabindex (> 0) disrupts natural focus order',
      ko: '양수 tabindex(> 0) 사용으로 자연스러운 초점 순서가 깨짐',
      ja: '正の tabindex (> 0) が自然なフォーカス順序を壊している',
      zh: '使用正数 tabindex (> 0) 破坏自然焦点顺序',
      es: 'tabindex positivo (> 0) rompe el orden natural de foco'
    },
    impact: {
      en: 'Elements with tabindex="1" or higher hijack keyboard Tab order unpredictably.',
      ko: 'tabindex="1" 이상의 값은 DOM 순서와 무관하게 먼저 포커스를 가로채 키보드 탐색을 혼란스럽게 합니다.',
      ja: 'DOM 順序と無関係にフォーカスを奪い、キーボード操作を混乱させます。',
      zh: '大于 0 的 tabindex 会打乱 DOM 顺序并导致键盘 Tab 导航混乱。',
      es: 'Secuestra el orden de Tab de forma impredecible.'
    },
    fix: {
      en: 'Use tabindex="0" or "-1" only, and arrange focus order via natural DOM sequence.',
      ko: 'tabindex는 0 또는 -1만 사용하고, 초점 순서는 HTML DOM 순서로 맞추세요.',
      ja: 'tabindex は 0 または -1 のみ使用し、順序は DOM 構造で整えてください。',
      zh: '仅使用 tabindex="0" 或 "-1"，并通过自然 DOM 顺序控制焦点。',
      es: 'Use solo tabindex="0" o "-1" y ordene el flujo en el DOM.'
    }
  },
  'aria-hidden-focus': {
    id: 'aria-hidden-focus',
    severity: 'serious',
    role: 'developer',
    mode: 'static',
    legalRisk: 'high',
    standards: { wcag: '4.1.2 (A) / 1.3.1 (A)', kwcag: '4.2.1 웹 애플리케이션 접근성 준수', eaa: 'EN 301 549 §9.4.1.2', ada: 'Focusable element hidden from AT', jis: '4.1.2 (A)' },
    title: {
      en: 'Focusable element inside aria-hidden="true"',
      ko: 'aria-hidden="true" 영역 내부에 포커스 가능한 요소 존재',
      ja: 'aria-hidden="true" 内にフォーカス可能な要素がある',
      zh: 'aria-hidden="true" 容器内存在可聚焦元素',
      es: 'Elemento enfocable dentro de aria-hidden="true"'
    },
    impact: {
      en: 'Keyboard users land on an invisible/silent element that screen readers ignore.',
      ko: '키보드 초점은 이동하지만 스크린리더가 요소를 숨겨 아무것도 읽지 않는 유령 초점이 발생합니다.',
      ja: 'キーボード焦点が当たるのにスクリーンリーダーに読み上げられない状態になります。',
      zh: '键盘焦点会落入被屏幕阅读器忽略的隐藏元素上。',
      es: 'El foco de teclado cae en elementos silenciados para lectores de pantalla.'
    },
    fix: {
      en: 'Remove aria-hidden="true" or set tabindex="-1" / inert on hidden containers.',
      ko: 'aria-hidden="true"를 제거하거나 숨겨진 컨테이너에 inert 속성 또는 tabindex="-1"을 적용하세요.',
      ja: 'aria-hidden="true" を外すか、inert 属性・tabindex="-1" を設定してください。',
      zh: '移除 aria-hidden="true"，或对隐藏容器设置 inert / tabindex="-1"。',
      es: 'Elimine aria-hidden="true" o aplique inert / tabindex="-1".'
    }
  },
  'aria-valid-role': {
    id: 'aria-valid-role',
    severity: 'serious',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '4.1.2 (A)', kwcag: '4.2.1 웹 애플리케이션 접근성 준수', eaa: 'EN 301 549 §9.4.1.2', ada: 'Invalid ARIA role breaks AT semantics', jis: '4.1.2 (A)' },
    title: {
      en: 'Invalid or misspelled WAI-ARIA role attribute',
      ko: '유효하지 않거나 오타가 있는 WAI-ARIA role 속성',
      ja: '無効またはスペルミスの WAI-ARIA role 属性',
      zh: '无效或拼写错误的 WAI-ARIA role 属性',
      es: 'Atributo role de WAI-ARIA inválido o mal escrito'
    },
    impact: {
      en: 'Assistive technologies ignore unknown role values and fail to convey widget semantics.',
      ko: '보조공학 도구가 알 수 없는 role 값을 무시해 UI 컴포넌트의 역할을 전달하지 못합니다.',
      ja: '支援技術が不明な role を無視し、UI の役割が伝わりません。',
      zh: '辅助技术会忽略未知 role 值，无法传达组件语义。',
      es: 'Las tecnologías asistivas ignoran roles desconocidos.'
    },
    fix: {
      en: 'Use a standard WAI-ARIA 1.2 role (e.g. button, dialog, navigation, tablist) or native HTML element.',
      ko: '표준 WAI-ARIA 1.2 role(button, dialog, navigation 등)을 사용하거나 네이티브 HTML 태그를 쓰세요.',
      ja: '標準の WAI-ARIA 1.2 role またはネイティブ HTML 要素を使用してください。',
      zh: '请使用标准 WAI-ARIA 1.2 role 或原生语义化 HTML 标签。',
      es: 'Use un role estándar WAI-ARIA 1.2 o un elemento HTML nativo.'
    }
  },
  'dialog-accessible': {
    id: 'dialog-accessible',
    severity: 'serious',
    role: 'developer',
    mode: 'static',
    legalRisk: 'high',
    standards: { wcag: '4.1.2 (A) / 2.4.3 (A)', kwcag: '2.1.2 초점 이동과 표시', eaa: 'EN 301 549 §9.4.1.2', ada: 'Inaccessible modal dialog', jis: '4.1.2 (A)' },
    title: {
      en: 'Dialog/modal missing accessible name (aria-label / aria-labelledby)',
      ko: '대화상자(<dialog> / role="dialog")에 접근 가능한 이름 누락',
      ja: 'ダイアログ (<dialog> / role="dialog") にアクセス可能な名前がない',
      zh: '对话框 (<dialog> / role="dialog") 缺少可访问名称',
      es: 'El diálogo/modal no tiene nombre accesible (aria-label / aria-labelledby)'
    },
    impact: {
      en: 'Screen reader users entering a modal cannot tell what dialog opened.',
      ko: '모달이 열렸을 때 스크린리더 사용자가 어떤 대화상자인지 파악하기 어렵습니다.',
      ja: 'モーダルが開いた際、何のダイアログなのか判別できません。',
      zh: '进入弹窗时屏幕阅读器用户无法得知当前对话框的用途。',
      es: 'Al abrir un modal, el usuario no sabe de qué diálogo se trata.'
    },
    fix: {
      en: 'Add aria-labelledby pointing to the modal heading (or aria-label) and ensure aria-modal="true" for modal dialogs.',
      ko: '모달 제목을 가리키는 aria-labelledby(또는 aria-label)와 모달인 경우 aria-modal="true"를 추가하세요.',
      ja: '見出しを参照する aria-labelledby（または aria-label）と aria-modal="true" を追加してください。',
      zh: '添加指向标题的 aria-labelledby（或 aria-label），模态弹窗请加上 aria-modal="true"。',
      es: 'Añada aria-labelledby (o aria-label) y aria-modal="true" para modales.'
    }
  },
  'duplicate-id': {
    id: 'duplicate-id',
    severity: 'moderate',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '4.1.2 (A) / 1.3.1 (A)', kwcag: '4.1.1 마크업 오류 방지', eaa: 'EN 301 549 §9.4.1.2', ada: 'Broken ARIA/label references', jis: '4.1.2 (A)' },
    title: {
      en: 'Duplicate id attribute values in DOM',
      ko: '문서 내 중복된 id 속성 존재',
      ja: 'DOM 内に重複する id 属性が存在する',
      zh: 'DOM 中存在重复的 id 属性值',
      es: 'Valores de atributo id duplicados en el DOM'
    },
    impact: {
      en: 'Duplicate IDs break <label for>, aria-labelledby, and aria-describedby bindings.',
      ko: 'id가 중복되면 <label for>, aria-labelledby, aria-describedby 참조가 잘못 연결됩니다.',
      ja: 'id の重複により label や ARIA 参照が壊れます。',
      zh: '重复的 ID 会破坏 label 和 ARIA 属性的引用关系。',
      es: 'Los IDs duplicados rompen las referencias de label y ARIA.'
    },
    fix: {
      en: 'Ensure every id attribute in the document is unique.',
      ko: '문서 내 모든 id 속성값이 고유하도록 수정하세요.',
      ja: '文書内のすべての id 属性値が一意になるよう修正してください。',
      zh: '确保文档中每个 id 属性值唯一。',
      es: 'Asegúrese de que cada id en el documento sea único.'
    }
  },
  'iframe-title': {
    id: 'iframe-title',
    severity: 'serious',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '4.1.2 (A) / 2.4.1 (A)', kwcag: '2.4.2 제목 제공 (프레임 제목)', eaa: 'EN 301 549 §9.4.1.2', ada: 'Unlabeled embedded frame', jis: '4.1.2 (A)' },
    title: {
      en: '<iframe> missing a descriptive title attribute',
      ko: '<iframe> 요소에 title 속성 누락',
      ja: '<iframe> 要素に title 属性がない',
      zh: '<iframe> 元素缺少描述性的 title 属性',
      es: '<iframe> sin atributo title descriptivo'
    },
    impact: {
      en: 'Screen reader users cannot tell what embedded content an iframe contains.',
      ko: '스크린리더 사용자가 임베드된 프레임이 어떤 콘텐츠(지도·영상·결제 등)인지 알 수 없습니다.',
      ja: '埋め込みフレームの内容をスクリーンリーダーが判別できません。',
      zh: '屏幕阅读器用户无法识别内嵌框架的内容。',
      es: 'No permite saber qué contenido incrustado contiene el iframe.'
    },
    fix: {
      en: 'Add a concise title attribute describing the embedded content (e.g. title="Product demo video").',
      ko: '프레임 콘텐츠를 설명하는 간결한 title 속성(예: title="제품 데모 영상")을 추가하세요.',
      ja: '埋め込み内容を説明する簡潔な title 属性を設定してください。',
      zh: '添加简明描述内嵌内容的 title 属性（如 title="产品演示视频"）。',
      es: 'Agregue un atributo title conciso describiendo el contenido.'
    }
  },
  'table-headers': {
    id: 'table-headers',
    severity: 'moderate',
    role: 'developer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '1.3.1 (A)', kwcag: '1.3.1 표의 구성', eaa: 'EN 301 549 §9.1.3.1', ada: 'Data table missing header cells', jis: '1.3.1 (A)' },
    title: {
      en: 'Data <table> missing <th> header cells',
      ko: '데이터 표(<table>)에 제목 셀(<th>) 누락',
      ja: 'データテーブル (<table>) に見出しセル (<th>) がない',
      zh: '数据表格 (<table>) 缺少表头单元格 (<th>)',
      es: 'Tabla de datos sin celdas de encabezado <th>'
    },
    impact: {
      en: 'Screen readers cannot associate data cells with column or row headers.',
      ko: '스크린리더가 데이터 셀이 어떤 열/행 제목에 속하는지 읽어줄 수 없습니다.',
      ja: 'データセルと列・行の見出しを関連付けて読み上げられません。',
      zh: '屏幕阅读器无法将数据单元格与行/列表头关联。',
      es: 'Los lectores de pantalla no asocian datos con sus encabezados.'
    },
    fix: {
      en: 'Use <th scope="col"> or <th scope="row"> for headers (or role="presentation" for layout tables).',
      ko: '제목 셀에 <th scope="col"> 또는 <th scope="row">를 사용하고, 표 제목(<caption>)을 함께 제공하세요.',
      ja: '見出しセルに <th scope="col"> や <th scope="row"> を使用してください。',
      zh: '为表头使用 <th scope="col"> 或 <th scope="row">，并酌情提供 <caption>。',
      es: 'Use <th scope="col"> o <th scope="row"> para los encabezados.'
    }
  },
  'media-autoplay': {
    id: 'media-autoplay',
    severity: 'serious',
    role: 'designer',
    mode: 'static',
    legalRisk: 'medium',
    standards: { wcag: '1.4.2 (A)', kwcag: '1.4.2 자동 재생 금지', eaa: 'EN 301 549 §9.1.4.2', ada: 'Uncontrolled audio interferes with AT', jis: '1.4.2 (A)' },
    title: {
      en: 'Autoplaying <audio>/<video> without muted attribute',
      ko: '음소거(muted) 없는 자동 재생 미디어(<audio>/<video>)',
      ja: 'ミュート (muted) なしの自動再生メディア',
      zh: '未静音 (muted) 的自动播放音视频',
      es: 'Reproducción automática de audio/video sin muted'
    },
    impact: {
      en: 'Unexpected audio talks over screen readers and makes navigation impossible.',
      ko: '예고 없는 자동 재생 소리가 스크린리더 음성과 겹쳐 탐색을 방해합니다.',
      ja: '自動再生音声がスクリーンリーダーの読み上げと重なり操作を妨げます。',
      zh: '意外的自动播放声音会干扰屏幕阅读器朗读。',
      es: 'El audio inesperado interfiere con el lector de pantalla.'
    },
    fix: {
      en: 'Remove autoplay or add muted alongside visible pause/stop controls.',
      ko: 'autoplay를 제거하거나 muted 속성과 명확한 정지/일시정지 컨트롤을 제공하세요.',
      ja: 'autoplay を削除するか、muted 属性と停止コントロールを提供してください。',
      zh: '移除 autoplay，或同时提供 muted 属性与可见的暂停/停止控件。',
      es: 'Elimine autoplay o añada muted junto con controles de pausa.'
    }
  },
  'color-contrast': {
    id: 'color-contrast',
    severity: 'critical',
    role: 'designer',
    mode: 'browser',
    legalRisk: 'high',
    standards: { wcag: '1.4.3 (AA)', kwcag: '1.4.3 텍스트 콘텐츠의 명도 대비', eaa: 'EN 301 549 §9.1.4.3', ada: 'Top ADA litigation trigger (#2)', jis: '1.4.3 (AA)' },
    title: {
      en: 'Insufficient text color contrast (< 4.5:1 normal / < 3:1 large)',
      ko: '텍스트 명도 대비 부족 (일반 4.5:1 / 큰 텍스트 3:1 미만)',
      ja: 'テキストのコントラスト比不足（通常 4.5:1 / 大文字 3:1 未満）',
      zh: '文本颜色对比度不足（普通文本 < 4.5:1 / 大文本 < 3:1）',
      es: 'Contraste de color de texto insuficiente (< 4.5:1 normal / < 3:1 grande)'
    },
    impact: {
      en: 'Low-vision and color-blind users struggle to read low-contrast text.',
      ko: '저시력·색각이상 사용자와 밝은 야외 환경에서 텍스트를 읽기 어렵습니다.',
      ja: '弱視・色覚特性のあるユーザーにとって文字が非常に読みづらくなります。',
      zh: '低视力和色觉障碍用户难以阅读低对比度文字。',
      es: 'Dificulta la lectura a personas con baja visión o daltonismo.'
    },
    fix: {
      en: 'Darken foreground text or lighten background to meet >= 4.5:1 (>= 3:1 for >= 18pt or 14pt bold).',
      ko: '글자색과 배경색의 명도 대비를 일반 텍스트 4.5:1 이상(큰 텍스트 3:1 이상)으로 조정하세요.',
      ja: '前景色と背景色のコントラスト比を 4.5:1 以上（大文字は 3:1 以上）に調整してください。',
      zh: '调整文字与背景色，使对比度达到 4.5:1 以上（大号文本 >= 3:1）。',
      es: 'Ajuste texto y fondo para lograr >= 4.5:1 (>= 3:1 en texto grande).'
    }
  },
  'target-size': {
    id: 'target-size',
    severity: 'moderate',
    role: 'designer',
    mode: 'browser',
    legalRisk: 'medium',
    standards: { wcag: '2.5.8 (AA)', kwcag: '2.1.3 조작 가능', eaa: 'EN 301 549 V4.1.1 §9.2.5.8 (not in V3.2.1)', ada: 'WCAG 2.2 touch target size', jis: 'Not in JIS X 8341-3:2016 (WCAG 2.2 draft)' },
    title: {
      en: 'Interactive target smaller than 24×24 CSS px',
      ko: '클릭/터치 컨트롤 크기가 24×24px 미만',
      ja: 'クリック・タップ領域が 24×24px 未満',
      zh: '交互目标尺寸小于 24×24 CSS 像素',
      es: 'Área interactiva menor a 24×24 px CSS'
    },
    impact: {
      en: 'Users with motor impairments or on touchscreens frequently mis-tap tiny buttons/links.',
      ko: '손 떨림·운동 장애 사용자나 모바일 터치 환경에서 작은 버튼을 정확히 누르기 어렵습니다.',
      ja: '運動障害のあるユーザーやタッチ操作で誤タップが起きやすくなります。',
      zh: '运动障碍或触屏用户容易误触过小的按钮或链接。',
      es: 'Provoca pulsaciones erróneas en pantallas táctiles o con movilidad reducida.'
    },
    fix: {
      en: 'Ensure interactive controls have at least 24×24 CSS px hit area (44×44px recommended on mobile).',
      ko: '버튼·아이콘 링크의 클릭 영역을 최소 24×24px(모바일 권장 44×44px) 이상으로 확보하세요.',
      ja: '操作領域を最低 24×24px（モバイル推奨 44×44px）以上確保してください。',
      zh: '确保交互控件点击区域至少 24×24px（移动端建议 44×44px）。',
      es: 'Asegure al menos 24×24 px CSS (44×44 px recomendado en móvil).'
    }
  },
  'focus-outline-removed': {
    id: 'focus-outline-removed',
    severity: 'serious',
    role: 'designer',
    mode: 'manual',
    legalRisk: 'high',
    standards: { wcag: '2.4.7 (AA)', kwcag: '2.1.2 초점 이동과 표시', eaa: 'EN 301 549 §9.2.4.7', ada: 'Invisible keyboard focus indicator', jis: '2.4.7 (AA)' },
    title: {
      en: 'Focus outline suppressed without visible alternative',
      ko: '키보드 포커스 표시(outline)가 시각적 대안 없이 제거됨',
      ja: 'フォーカスリング (outline) が代替表示なしで消されている',
      zh: '移除了焦点轮廓 (outline) 且无可见替代样式',
      es: 'Contorno de foco oculto sin alternativa visible'
    },
    impact: {
      en: 'Keyboard users lose track of which control is currently focused.',
      ko: '키보드 사용자가 현재 어떤 버튼이나 링크에 초점이 있는지 알 수 없습니다.',
      ja: 'キーボード操作中に現在どの要素にフォーカスがあるか見えなくなります。',
      zh: '键盘用户无法分辨当前焦点位于哪个控件上。',
      es: 'Los usuarios de teclado pierden de vista el elemento enfocado.'
    },
    fix: {
      en: 'Replace outline: none with a high-contrast :focus-visible ring (e.g. 2px solid with offset).',
      ko: 'outline: none 대신 :focus-visible에 명확한 2px 이상 고대비 포커스 링을 제공하세요.',
      ja: 'outline: none を避け、:focus-visible で高コントラストな 2px 以上の枠線を表示してください。',
      zh: '用高对比度的 :focus-visible 轮廓（如 2px solid）替代 outline: none。',
      es: 'Reemplace outline: none por un anillo :focus-visible de alto contraste.'
    }
  }
};

export const MANUAL_CHECKLIST = [
  {
    id: 'manual-keyboard-flow',
    wcag: '2.1.1 / 2.1.2 (A)',
    kwcag: '2.1.1 키보드 사용 보장',
    en: 'Tab through the entire page: can every menu, dropdown, modal, and button be operated with Keyboard only without getting trapped?',
    ko: '마우스 없이 Tab/Shift+Tab/Enter/Esc만으로 전체 메뉴·드롭다운·모달을 조작하고 빠져나올 수 있는가?',
    ja: 'マウスを使わず Tab/Enter/Esc のみで全メニュー・モーダルを操作し、フォーカストラップなく抜けられるか？',
    zh: '仅使用键盘 Tab/Shift+Tab/Enter/Esc 能否操作全部菜单、下拉框和弹窗且不发生焦点陷阱？',
    es: '¿Se puede operar cada menú, desplegable y modal solo con teclado sin quedar atrapado?'
  },
  {
    id: 'manual-modal-focus',
    wcag: '2.4.3 (A)',
    kwcag: '2.1.2 초점 이동과 표시',
    en: 'When opening a modal/drawer, does focus move inside it, stay trapped while open, and return to the trigger button on close?',
    ko: '모달/드로어를 열 때 초점이 내부로 이동하고, 닫을 때 원래 트리거 버튼으로 초점이 복귀하는가?',
    ja: 'モーダルを開いた際にフォーカスが内部へ移動し、閉じた際に元のトリガーボタンへ戻るか？',
    zh: '打开弹窗/抽屉时焦点是否移入内部，关闭时是否返回原触发按钮？',
    es: 'Al abrir un modal, ¿el foco entra en él y regresa al botón disparador al cerrarlo?'
  },
  {
    id: 'manual-alt-context',
    wcag: '1.1.1 (A)',
    kwcag: '1.1.1 적절한 대체 텍스트 제공',
    en: 'Do complex charts, banners, and product images convey equivalent meaning in alt text or adjacent descriptions?',
    ko: '차트·배너·상품 이미지의 alt 텍스트가 시각 정보와 동등한 의미를 전달하는가?',
    ja: 'グラフ・バナー・商品画像の alt や周辺説明が視覚情報と同等の意味を伝えているか？',
    zh: '复杂图表、横幅和商品图的 alt 或相邻文本是否传达了同等语义？',
    es: '¿Los gráficos, banners e imágenes transmiten información equivalente en su texto alternativo?'
  },
  {
    id: 'manual-color-alone',
    wcag: '1.4.1 (A)',
    kwcag: '1.4.1 색에 무관한 콘텐츠 인식',
    en: 'Are errors, required fields, and status badges distinguishable without relying on color alone (icons/text/patterns)?',
    ko: '오류 표시, 필수 항목, 상태 배지가 색상뿐 아니라 아이콘·텍스트·패턴으로도 구분되는가?',
    ja: 'エラー・必須項目・ステータスが色だけでなくアイコンやテキストでも区別できるか？',
    zh: '错误提示、必填项和状态徽章是否不只依赖颜色，而是配合图标或文字区分？',
    es: '¿Los errores y estados se distinguen sin depender únicamente del color?'
  },
  {
    id: 'manual-zoom-reflow',
    wcag: '1.4.10 (AA)',
    kwcag: '1.4.4 콘텐츠 간의 구분 (WCAG 1.4.10 리플로우 병행)',
    en: 'At 200% zoom or 320px viewport width, does content reflow cleanly without horizontal scrolling or clipped text?',
    ko: '200% 확대 또는 320px 폭에서 가로 스크롤이나 텍스트 잘림 없이 자연스럽게 재배치되는가?',
    ja: '200% 拡大または 320px 幅で横スクロールや文字切れなくリフローされるか？',
    zh: '在 200% 缩放或 320px 宽度下，页面是否自然重排且无水平滚动或文字截断？',
    es: 'Al 200% de zoom o 320px de ancho, ¿el contenido fluye sin scroll horizontal ni recortes?'
  },
  {
    id: 'manual-captions-sr',
    wcag: '1.2.2 (A) / 4.1.3 (AA)',
    kwcag: '1.2.1 자막 제공',
    en: 'Do videos have accurate captions, and are dynamic toasts/errors announced via aria-live regions?',
    ko: '동영상에 정확한 자막이 제공되며, 토스트·폼 오류 메시지가 aria-live 영역으로 스크린리더에 전달되는가?',
    ja: '動画に正確な字幕があり、トースト通知やエラーが aria-live で読み上げられるか？',
    zh: '视频是否提供准确字幕，动态提示和表单错误是否通过 aria-live 通知屏幕阅读器？',
    es: '¿Los videos tienen subtítulos precisos y los avisos dinámicos usan aria-live?'
  }
];

export const KWCAG_22_ITEMS = [
  { id: '1.1.1', principle: '1. 인식의 용이성', name: '적절한 대체 텍스트 제공', ruleIds: ['img-alt', 'img-alt-suspicious'] },
  { id: '1.2.1', principle: '1. 인식의 용이성', name: '자막 제공', ruleIds: [] },
  { id: '1.3.1', principle: '1. 인식의 용이성', name: '표의 구성', ruleIds: ['table-headers'] },
  { id: '1.3.2', principle: '1. 인식의 용이성', name: '콘텐츠의 선형구조', ruleIds: ['heading-order'] },
  { id: '1.3.3', principle: '1. 인식의 용이성', name: '명확한 지시사항 제공', ruleIds: [] },
  { id: '1.4.1', principle: '1. 인식의 용이성', name: '색에 무관한 콘텐츠 인식', ruleIds: [] },
  { id: '1.4.2', principle: '1. 인식의 용이성', name: '자동 재생 금지', ruleIds: ['media-autoplay'] },
  { id: '1.4.3', principle: '1. 인식의 용이성', name: '텍스트 콘텐츠의 명도 대비', ruleIds: ['color-contrast'] },
  { id: '1.4.4', principle: '1. 인식의 용이성', name: '콘텐츠 간의 구분', ruleIds: [] },
  { id: '2.1.1', principle: '2. 운용의 용이성', name: '키보드 사용 보장', ruleIds: [] },
  { id: '2.1.2', principle: '2. 운용의 용이성', name: '초점 이동과 표시', ruleIds: ['tabindex-positive', 'focus-outline-removed', 'dialog-accessible'] },
  { id: '2.1.3', principle: '2. 운용의 용이성', name: '조작 가능', ruleIds: ['target-size'] },
  { id: '2.1.4', principle: '2. 운용의 용이성', name: '문자 단축키', ruleIds: [] },
  { id: '2.2.1', principle: '2. 운용의 용이성', name: '응답시간 조절', ruleIds: ['meta-refresh-redirect'] },
  { id: '2.2.2', principle: '2. 운용의 용이성', name: '정지 기능 제공', ruleIds: [] },
  { id: '2.3.1', principle: '2. 운용의 용이성', name: '깜빡임과 번쩍임 사용 제한', ruleIds: [] },
  { id: '2.4.1', principle: '2. 운용의 용이성', name: '반복영역 건너뛰기', ruleIds: ['landmark-main', 'skip-link'] },
  { id: '2.4.2', principle: '2. 운용의 용이성', name: '제목 제공', ruleIds: ['document-title', 'heading-h1', 'iframe-title'] },
  { id: '2.4.3', principle: '2. 운용의 용이성', name: '적절한 링크 텍스트', ruleIds: ['link-name', 'link-ambiguous'] },
  { id: '2.4.4', principle: '2. 운용의 용이성', name: '고정된 참조 위치 정보', ruleIds: [] },
  { id: '2.5.1', principle: '2. 운용의 용이성', name: '단일 포인터 입력 지원', ruleIds: [] },
  { id: '2.5.2', principle: '2. 운용의 용이성', name: '포인터 입력 취소', ruleIds: [] },
  { id: '2.5.3', principle: '2. 운용의 용이성', name: '레이블과 네임', ruleIds: [] },
  { id: '2.5.4', principle: '2. 운용의 용이성', name: '동작기반 작동', ruleIds: [] },
  { id: '3.1.1', principle: '3. 이해의 용이성', name: '기본 언어 표시', ruleIds: ['html-has-lang'] },
  { id: '3.2.1', principle: '3. 이해의 용이성', name: '사용자 요구에 따른 실행', ruleIds: [] },
  { id: '3.2.2', principle: '3. 이해의 용이성', name: '찾기 쉬운 도움 정보', ruleIds: [] },
  { id: '3.3.1', principle: '3. 이해의 용이성', name: '오류 정정', ruleIds: ['form-error-describedby'] },
  { id: '3.3.2', principle: '3. 이해의 용이성', name: '레이블 제공', ruleIds: ['form-label'] },
  { id: '3.3.3', principle: '3. 이해의 용이성', name: '접근 가능한 인증', ruleIds: [] },
  { id: '3.3.4', principle: '3. 이해의 용이성', name: '반복 입력 정보', ruleIds: [] },
  { id: '4.1.1', principle: '4. 견고성', name: '마크업 오류 방지', ruleIds: ['duplicate-id'] },
  { id: '4.2.1', principle: '4. 견고성', name: '웹 애플리케이션 접근성 준수', ruleIds: ['button-name', 'aria-hidden-focus', 'aria-valid-role'] }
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
