/* =========================================================
   喵星三寶識字大冒險 (Cat Trio's Hanzi & English Adventure)
   廣東話真人感配音版 (zh-HK-HiuMaanNeural)：
   - 預先載入本地 MP3 語音檔，支援無延遲即時播放
   - 播放前自動 pause() 並重置 currentTime = 0 避免疊聲
   - 兼容手機及 iPad Safari 首次點擊解鎖 Audio 權限
   ========================================================= */

const STORAGE_KEY = 'hanzi_adventure_v4';
const ROUND_SIZE = 12;
const LESSON_SIZE = 12;
const REVIEW_DEFAULT_SIZE = 32;

const VOICE_CLIP_PATHS = {
  welcome: ['audio/welcome.mp3?v=2'],
  correct: ['audio/correct_1.mp3?v=2', 'audio/correct_2.mp3?v=2'],
  wrong: ['audio/wrong_1.mp3?v=2', 'audio/wrong_2.mp3?v=2'],
  win: ['audio/win.mp3?v=3']
};
const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const STICKERS = [
  { id: 'star', emoji: '🌟', name: '閃亮小星星' },
  { id: 'bear', emoji: '🐱', name: '喵星三寶' },
  { id: 'rainbow', emoji: '🌈', name: '開心彩虹' },
  { id: 'rocket', emoji: '🚀', name: '聰明火箭' },
  { id: 'crown', emoji: '👑', name: '識字小皇冠' },
  { id: 'butterfly', emoji: '🦋', name: '魔法蝴蝶' },
  { id: 'lion', emoji: '🦁', name: '勇敢獅子' },
  { id: 'gem', emoji: '💎', name: '智慧寶石' }
];

const CATS = [
  {
    id: 'captain',
    name: '隊長',
    role: '大家姐・最肥最大隻白貓',
    img: 'images/cat_captain.jpg',
    headImg: 'images/cat_captain_head.png',
    headBox: { x: 22, y: 10, w: 96, h: 89 },
    sizeScale: 1.15,
    torsoScaleX: 1.06,
    bodyFill: '#ffffff',
    bellyFill: '#fff7ee',
    tailType: 'white',
    spot: '',
    greeting: '喵～我係大家姐<strong>隊長</strong> 🐱 跟我一齊展開<strong>中英文識字大冒險</strong>！',
    prompts: ['隊長坐定定陪你一齊睇題目啦！', '慢慢諗唔使急，隊長撐你！'],
    cheers: ['好叻呀！大家姐隊長頒個讚俾你！', '喵嗚～答啱晒，真係好醒目！'],
    comforts: ['唔緊要呀，隊長陪你再睇清楚啲！', '差少少咋，深呼吸再試多一次！'],
    petReactions: [
      '呼嚕呼嚕～反轉肥肚腩等你摸好舒服呀！💖',
      '咪嗚～幫大家姐搔下軟綿綿肚腩仔啦～💕',
      '啊～摸肚腩摸到唔想起身喇！✨'
    ]
  },
  {
    id: 'cousin_sis',
    name: '表妹',
    role: '溫柔中等身形虎斑姐姐',
    img: 'images/cat_cousin_sis.jpg',
    headImg: 'images/cat_cousin_sis_head.png',
    headBox: { x: 26, y: 10, w: 88, h: 88 },
    sizeScale: 1.02,
    torsoScaleX: 0.94,
    bodyFill: '#724b2d',
    bellyFill: '#f3aa58',
    tailType: 'tabby',
    spot: 'tabby',
    greeting: '咪嗚～我係<strong>表妹</strong> 🐱 歡迎來到<strong>中英文識字大冒險</strong>，今日想學邊組字呀？',
    prompts: ['表妹喺度靜靜地陪你溫習呀～', '睇下題目提示，你一定搵到答案！'],
    cheers: ['好叻叻呀！表妹好開心呀！', '答啱晒！又賺到蜂蜜 🍯 買貓零食喇！'],
    comforts: ['慢慢嚟唔使急，表妹同你一齊諗！', '唔緊要，睇下解釋再揀過啦～'],
    petReactions: [
      '咪嗚～表妹翻轉肚腩任你摸摸～好溫柔呀！💕',
      '呼嚕嚕…搔下肚腩好放鬆想瞓著添～🌸',
      '摸肚腩最開心喇，尾仔都搖埋！💖'
    ]
  },
  {
    id: 'cousin_bro',
    name: '表弟',
    role: '嬌小活潑白黑小男生',
    img: 'images/cat_cousin_bro.jpg',
    headImg: 'images/cat_cousin_bro_head.png',
    headBox: { x: 28, y: 15, w: 84, h: 78 },
    sizeScale: 0.84,
    torsoScaleX: 0.86,
    bodyFill: '#ffffff',
    bellyFill: '#fffdf9',
    tailType: 'patch',
    spot: 'bro_patch',
    greeting: '喵喵！我係最細嘅<strong>表弟</strong> 🐱 一齊去<strong>中英文識字大冒險</strong>玩遊戲啦！',
    prompts: ['表弟準備好啦，我哋一齊挑戰呢題！', '衝呀！一齊搵出正確答案！'],
    cheers: ['哇！你勁過表弟好多呀！', 'YEAH！好犀利，快啲攞蜂蜜買肉泥！'],
    comforts: ['哎呀差啲中！表弟陪你再試一次！', '唔好放棄呀，再試下另一個選項！'],
    petReactions: [
      '喵嘻嘻！表弟反轉肚腩投降任摸啦！🐾',
      '好痕呀好痕呀～再搔下表弟個肚仔！⚡',
      '呼嚕嚕～摸肚腩滿分，開心到腳仔郁郁下！💖'
    ]
  }
];

const CAT_OUTFITS = [
  {
    id: 'sailor',
    name: '櫻花水手校服',
    shortName: '水手服',
    tag: '學院風套裝',
    cost: 6,
    hatSvg: `
      <g>
        <ellipse cx="55" cy="24" rx="22" ry="10" fill="#274073" stroke="#18274a" stroke-width="2.5"/>
        <ellipse cx="55" cy="20" rx="18" ry="7" fill="#355596"/>
        <circle cx="71" cy="18" r="5" fill="#ff85a9" stroke="#b3395d" stroke-width="1.5"/>
        <circle cx="71" cy="18" r="2" fill="#ffe066"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M29 14 Q63 23 97 14 Q109 42 99 66 Q63 74 27 66 Q17 42 29 14 Z" fill="#ffffff" stroke="#3c2a1e" stroke-width="2.4"/>
        <path d="M36 14 L63 34 L90 14 L85 26 L63 39 L41 26 Z" fill="#2c4a86" stroke="#1b2e59" stroke-width="2" stroke-linejoin="round"/>
        <path d="M40 20 L63 33 L86 20" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M22 43 Q63 50 104 43 L103 69 Q63 75 23 69 Z" fill="#274073" stroke="#18274a" stroke-width="2.2"/>
        <line x1="44" y1="47" x2="41" y2="66" stroke="#1b2e59" stroke-width="2"/>
        <line x1="63" y1="48" x2="63" y2="68" stroke="#1b2e59" stroke-width="2"/>
        <line x1="82" y1="47" x2="85" y2="66" stroke="#1b2e59" stroke-width="2"/>
        <path d="M55 29 L63 34 L55 39 Z" fill="#ff5c8a" stroke="#9e2249" stroke-width="1.5"/>
        <path d="M71 29 L63 34 L71 39 Z" fill="#ff5c8a" stroke="#9e2249" stroke-width="1.5"/>
        <circle cx="63" cy="34" r="3.8" fill="#ff85a9" stroke="#9e2249" stroke-width="1.5"/>
      </g>
    `
  },
  {
    id: 'strawberry',
    name: '士多啤梨圍裙',
    shortName: '士多啤梨',
    tag: '甜美小洋裝',
    cost: 8,
    hatSvg: `
      <g>
        <ellipse cx="55" cy="24" rx="21" ry="9" fill="#fff3e0" stroke="#7a4b22" stroke-width="2.4"/>
        <path d="M49 16 Q55 8 61 16 Q59 24 55 25 Q51 24 49 16 Z" fill="#ff4769" stroke="#991b35" stroke-width="1.8"/>
        <path d="M49 15 Q55 11 61 15" fill="none" stroke="#45b864" stroke-width="3" stroke-linecap="round"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M29 14 Q63 23 97 14 Q108 40 99 56 Q63 62 27 56 Q18 40 29 14 Z" fill="#fff8eb"/>
        <path d="M24 32 Q63 38 102 32 L103 68 Q63 75 23 68 Z" fill="#ff85a6" stroke="#a62b50" stroke-width="2.2"/>
        <rect x="42" y="18" width="8.5" height="17" rx="3.2" fill="#ff6690" stroke="#a62b50" stroke-width="1.8"/>
        <rect x="75.5" y="18" width="8.5" height="17" rx="3.2" fill="#ff6690" stroke="#a62b50" stroke-width="1.8"/>
        <circle cx="38" cy="51" r="2.6" fill="#fff4f7"/>
        <circle cx="88" cy="51" r="2.6" fill="#fff4f7"/>
        <circle cx="45" cy="59" r="2.2" fill="#fff4f7"/>
        <circle cx="81" cy="59" r="2.2" fill="#fff4f7"/>
        <path d="M56 42 Q63 37 70 42 Q69 56 63 60 Q57 56 56 42 Z" fill="#ff385c" stroke="#8f1832" stroke-width="1.6"/>
        <path d="M56 41 Q63 37.5 70 41" fill="none" stroke="#44b862" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    `
  },
  {
    id: 'bee',
    name: '嗡嗡小蜜蜂裝',
    shortName: '蜜蜂裝',
    tag: '萌萌連身衣',
    cost: 10,
    hatSvg: `
      <g>
        <path d="M36 27 Q55 17 74 27" fill="none" stroke="#4a3016" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M44 22 Q39 8 34 8" fill="none" stroke="#4a3016" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M66 22 Q71 8 76 8" fill="none" stroke="#4a3016" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="33" cy="8" r="5" fill="#ffd43b" stroke="#4a3016" stroke-width="2"/>
        <circle cx="77" cy="8" r="5" fill="#ffd43b" stroke="#4a3016" stroke-width="2"/>
      </g>
    `,
    backSvg: `
      <g>
        <ellipse cx="26" cy="106" rx="13" ry="8" transform="rotate(-24 26 106)" fill="#e7f8ff" stroke="#7bc8eb" stroke-width="2.2" opacity="0.92"/>
        <ellipse cx="114" cy="106" rx="13" ry="8" transform="rotate(24 114 106)" fill="#e7f8ff" stroke="#7bc8eb" stroke-width="2.2" opacity="0.92"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M29 14 Q63 23 97 14 Q109 42 99 67 Q63 75 27 67 Q17 42 29 14 Z" fill="#ffd43b"/>
        <path d="M22 33 Q63 39 104 33 L105 42 Q63 48 21 42 Z" fill="#4a3016"/>
        <path d="M22 49 Q63 55 104 49 L103 58 Q63 64 23 58 Z" fill="#4a3016"/>
        <path d="M45 19 Q63 29 81 19 Q76 28 63 30 Q50 28 45 19 Z" fill="#fff5cc" stroke="#c98c10" stroke-width="1.5"/>
      </g>
    `
  },
  {
    id: 'royal',
    name: '皇室小斗篷',
    shortName: '皇室披風',
    tag: '尊貴國王裝',
    cost: 12,
    hatSvg: `
      <g>
        <path d="M36 28 L39 10 L49 18 L55 5 L61 18 L71 10 L74 28 Z" fill="#ffd43b" stroke="#8f5b00" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="55" cy="18" r="3" fill="#ff3b6b"/>
        <circle cx="43" cy="21" r="2.2" fill="#3b82f6"/>
        <circle cx="67" cy="21" r="2.2" fill="#3b82f6"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M26 15 Q63 24 100 15 Q113 44 106 67 Q63 76 20 67 Q13 44 26 15 Z" fill="#c92a49" stroke="#6e1123" stroke-width="3" stroke-linejoin="round"/>
        <path d="M39 27 L87 27 L90 65 Q63 71 36 65 Z" fill="#3b5bdb" stroke="#22378f" stroke-width="2"/>
        <path d="M26 15 Q63 32 100 15 Q95 28 63 33 Q31 28 26 15 Z" fill="#fffdf9" stroke="#9e8e7b" stroke-width="2.2"/>
        <circle cx="42" cy="23" r="1.9" fill="#3b2f26"/>
        <circle cx="63" cy="26" r="1.9" fill="#3b2f26"/>
        <circle cx="84" cy="23" r="1.9" fill="#3b2f26"/>
        <circle cx="63" cy="34" r="5.5" fill="#ffd43b" stroke="#8f5b00" stroke-width="2"/>
        <polygon points="63,42 65.5,48 71,48 66.5,51.5 68,57 63,53.5 58,57 59.5,51.5 55,48 60.5,48" fill="#ffd43b"/>
      </g>
    `
  },
  {
    id: 'detective',
    name: '英倫小偵探裝',
    shortName: '偵探裝',
    tag: '聰明探長裝',
    cost: 14,
    hatSvg: `
      <g>
        <path d="M34 25 Q55 8 76 25 Z" fill="#b8844c" stroke="#593a22" stroke-width="2.4"/>
        <path d="M30 25 Q55 29 80 25 Q76 21 55 21 Q34 21 30 25 Z" fill="#8f6132" stroke="#593a22" stroke-width="2"/>
        <line x1="46" y1="15" x2="43" y2="23" stroke="#7d4f22" stroke-width="1.6"/>
        <line x1="64" y1="15" x2="67" y2="23" stroke="#7d4f22" stroke-width="1.6"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M28 14 Q63 23 98 14 Q109 42 102 66 Q63 73 24 66 Q17 42 28 14 Z" fill="#d9a66c" stroke="#6b4423" stroke-width="3"/>
        <path d="M29 15 L63 37 L97 15 L87 31 L63 40 L39 31 Z" fill="#b37a43" stroke="#6b4423" stroke-width="2.2"/>
        <path d="M59 33 L67 33 L69 56 L63 62 L57 56 Z" fill="#d63b4b" stroke="#731823" stroke-width="1.6"/>
        <circle cx="45" cy="45" r="2.8" fill="#593a22"/>
        <circle cx="81" cy="45" r="2.8" fill="#593a22"/>
        <circle cx="45" cy="57" r="2.8" fill="#593a22"/>
        <circle cx="81" cy="57" r="2.8" fill="#593a22"/>
        <circle cx="85" cy="36" r="5.5" fill="#e8f7ff" stroke="#8c6239" stroke-width="2"/>
        <line x1="89" y1="40" x2="94" y2="45" stroke="#593a22" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    `
  },
  {
    id: 'astronaut',
    name: '星際太空戰衣',
    shortName: '太空衣',
    tag: '宇宙探險服',
    cost: 15,
    hatSvg: `
      <g>
        <path d="M35 28 Q55 15 75 28" fill="none" stroke="#4dabf7" stroke-width="4" stroke-linecap="round"/>
        <line x1="39" y1="22" x2="34" y2="10" stroke="#495057" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="71" y1="22" x2="76" y2="10" stroke="#495057" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="34" cy="9" r="4" fill="#38d9a9" stroke="#1864ab" stroke-width="1.8"/>
        <circle cx="76" cy="9" r="4" fill="#38d9a9" stroke="#1864ab" stroke-width="1.8"/>
      </g>
    `,
    bodySvg: `
      <g>
        <path d="M28 14 Q63 24 98 14 Q108 42 99 65 Q63 73 27 65 Q18 42 28 14 Z" fill="#f8fbff" stroke="#3b5c85" stroke-width="3"/>
        <path d="M32 15 Q63 28 94 15 Q91 27 63 31 Q35 27 32 15 Z" fill="#4dabf7" stroke="#1971c2" stroke-width="2.2"/>
        <rect x="24" y="49" width="78" height="8.5" rx="3.5" fill="#ff922b" stroke="#b55309" stroke-width="2"/>
        <rect x="57" y="48" width="12" height="10.5" rx="2.5" fill="#ffd43b" stroke="#b55309" stroke-width="1.8"/>
        <rect x="49" y="33" width="28" height="12.5" rx="4" fill="#e7f5ff" stroke="#339af0" stroke-width="1.8"/>
        <circle cx="56" cy="39" r="2.6" fill="#ff4d6d"/>
        <circle cx="63" cy="39" r="2.6" fill="#ffd43b"/>
        <circle cx="70" cy="39" r="2.6" fill="#20c997"/>
      </g>
    `
  }
];

const CAT_ACCESSORIES = [
  {
    id: 'glasses',
    name: '型仔太陽眼鏡',
    cost: 6,
    slot: 'eyes',
    previewEmoji: '🕶️',
    svg: `
      <svg viewBox="0 0 90 32">
        <line x1="6" y1="12" x2="15" y2="12" stroke="#22192e" stroke-width="3" stroke-linecap="round"/>
        <line x1="75" y1="12" x2="84" y2="12" stroke="#22192e" stroke-width="3" stroke-linecap="round"/>
        <rect x="13" y="6" width="27" height="20" rx="8" fill="#2c2240" stroke="#140e1f" stroke-width="2.5"/>
        <rect x="50" y="6" width="27" height="20" rx="8" fill="#2c2240" stroke="#140e1f" stroke-width="2.5"/>
        <path d="M40 13 Q45 10 50 13" fill="none" stroke="#140e1f" stroke-width="3"/>
        <line x1="18" y1="11" x2="25" y2="11" stroke="#b197fc" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
        <line x1="55" y1="11" x2="62" y2="11" stroke="#b197fc" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
      </svg>
    `
  },
  {
    id: 'round_glasses',
    name: '書卷圓框眼鏡',
    cost: 5,
    slot: 'eyes',
    previewEmoji: '🤓',
    svg: `
      <svg viewBox="0 0 90 32">
        <circle cx="27" cy="16" r="11" fill="rgba(255,255,255,0.22)" stroke="#c2851d" stroke-width="2.8"/>
        <circle cx="63" cy="16" r="11" fill="rgba(255,255,255,0.22)" stroke="#c2851d" stroke-width="2.8"/>
        <path d="M38 15 Q45 12 52 15" fill="none" stroke="#c2851d" stroke-width="2.6"/>
        <line x1="8" y1="14" x2="16" y2="15" stroke="#c2851d" stroke-width="2.4"/>
        <line x1="74" y1="15" x2="82" y2="14" stroke="#c2851d" stroke-width="2.4"/>
      </svg>
    `
  },
  {
    id: 'ear_bow',
    name: '甜美頭花蝴蝶結',
    cost: 4,
    slot: 'ear',
    previewEmoji: '🎀',
    svg: `
      <svg viewBox="0 0 36 36">
        <path d="M6 12 L18 18 L6 24 Z" fill="#ff5c8a" stroke="#9e1f47" stroke-width="2" stroke-linejoin="round"/>
        <path d="M30 12 L18 18 L30 24 Z" fill="#ff5c8a" stroke="#9e1f47" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="18" cy="18" r="4.5" fill="#ff9ebb" stroke="#9e1f47" stroke-width="2"/>
      </svg>
    `
  }
];

const CAT_SNACKS = [
  { id: 'fish', emoji: '🐟', name: '香脆小魚乾', cost: 2, reaction: '咔嚓咔嚓！呢條小魚乾超香脆呀，多謝你！' },
  { id: 'churu', emoji: '🥢', name: '美味肉泥貓條', cost: 3, reaction: '嗦嗦嗦～肉泥貓條好滑好好味，食到唔捨得停！' },
  { id: 'milk', emoji: '🥛', name: '暖笠笠貓咪羊奶', cost: 3, reaction: '咕嚕咕嚕～飲完暖笠笠羊奶，即刻精神晒！' },
  { id: 'can', emoji: '🥫', name: '鮮魚營養罐頭', cost: 4, reaction: '哇！大大罐鮮魚罐頭，食到舔舔脷呀！' },
  { id: 'treat', emoji: '🧶', name: '活力貓草小魚餅', cost: 4, reaction: '食完貓草餅即刻充滿活力，一齊學多啲新字！' },
  { id: 'shrimp', emoji: '🍤', name: '脆卜卜凍乾蝦仁', cost: 5, reaction: '係高級凍乾蝦仁呀！好幸福，繼續加油學習！' }
];

// =========================================================
// 中文完整進階詞庫 (55 組詞語)
// =========================================================
// =========================================================
// 中文生字詞庫 (68 個字詞｜按種類分組＋難度 Lv.1→Lv.3 遞進)
// =========================================================
const ZH_CATEGORIES = [
  { id: 'all', label: '📚 全部種類' },
  { id: 'nature', label: '🌿 自然生態' },
  { id: 'character', label: '💖 品德心靈' },
  { id: 'family', label: '🏠 家庭情緒' },
  { id: 'community', label: '🚒 社區節日' },
  { id: 'school', label: '🏫 校園資料' }
];

const VOCAB_BANK = [
  // --- 1. 自然與動物生態 (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: '兩', category: 'nature', level: 1, meaning: '一對、兩個嘅數目', sentence: '樹上面有＿＿隻小鳥喺度唱歌。', fullSentence: '樹上面有兩隻小鳥喺度唱歌。', confusables: ['爬', '叢', '卵'] },
  { word: '爬', category: 'nature', level: 1, meaning: '用手腳或者肚仔貼住地面慢慢向前行', sentence: '小烏龜喺草地上面慢慢＿＿。', fullSentence: '小烏龜喺草地上面慢慢爬。', confusables: ['兩', '叢', '胎'] },
  { word: '植物', category: 'nature', level: 1, meaning: '有根、有葉會生長嘅花草同樹木', sentence: '我哋要淋水，幫陽台嘅＿＿快高長大。', fullSentence: '我哋要淋水，幫陽台嘅植物快高長大。', confusables: ['昆蟲', '自然', '雀巢'] },
  { word: '自然', category: 'nature', level: 1, meaning: '原本就存在嘅山、水、花草同動物世界', sentence: '假日我哋去郊野公園親近大＿＿。', fullSentence: '假日我哋去郊野公園親近大自然。', confusables: ['環境', '生態', '植物'] },
  { word: '昆蟲', category: 'nature', level: 1, meaning: '有六隻腳嘅細小動物，例如蝴蝶、蜜蜂同螞蟻', sentence: '花園入面有好多彩色嘅＿＿飛嚟飛去。', fullSentence: '花園入面有好多彩色嘅昆蟲飛嚟飛去。', confusables: ['植物', '雀巢', '哺乳類'] },
  { word: '雀巢', category: 'nature', level: 1, meaning: '雀仔用樹枝同乾草整成嘅溫暖小家', sentence: '大樹上面有一個好溫暖嘅＿＿。', fullSentence: '大樹上面有一個好溫暖嘅雀巢。', confusables: ['昆蟲', '棲息', '卵'] },
  { word: '叢', category: 'nature', level: 2, meaning: '聚埋一齊生長嘅草木或者一堆嘢', sentence: '草＿＿入面躲住一隻細小嘅蚱蜢。', fullSentence: '草叢入面躲住一隻細小嘅蚱蜢。', confusables: ['爬', '兩', '卵'] },
  { word: '卵', category: 'nature', level: 2, meaning: '雀仔、昆蟲或者青蛙生出嚟嘅蛋', sentence: '雀媽媽喺窩入面小心睇住啲＿＿。', fullSentence: '雀媽媽喺窩入面小心睇住啲卵。', confusables: ['胎', '雀巢', '繁殖'] },
  { word: '胎', category: 'nature', level: 2, meaning: '貓貓、狗狗等動物喺媽媽肚入面長大再生出嚟', sentence: '貓媽媽今次生咗一＿＿可愛嘅小貓。', fullSentence: '貓媽媽今次生咗一胎可愛嘅小貓。', confusables: ['卵', '哺乳類', '繁殖'] },
  { word: '保護', category: 'nature', level: 2, meaning: '小心睇住同愛惜，唔好俾人傷害或整爛', sentence: '我哋要一齊＿＿地球同小動物。', fullSentence: '我哋要一齊保護地球同小動物。', confusables: ['復育', '照顧', '環境'] },
  { word: '環境', category: 'nature', level: 2, meaning: '我哋周圍生活住嘅空氣、水源同地方', sentence: '唔好亂掉垃圾，一齊保持校園＿＿乾淨。', fullSentence: '唔好亂掉垃圾，一齊保持校園環境乾淨。', confusables: ['生態', '自然', '資源'] },
  { word: '餵飼', category: 'nature', level: 2, meaning: '攞食物俾小動物或者寵物食', sentence: '喺公園唔可以隨便＿＿野生猴子同雀仔。', fullSentence: '喺公園唔可以隨便餵飼野生猴子同雀仔。', confusables: ['照顧', '保護', '扶助'] },
  { word: '性命', category: 'nature', level: 2, meaning: '生物生存落去嘅寶貴生命', sentence: '每隻小動物嘅＿＿都好寶貴，要好好珍惜。', fullSentence: '每隻小動物嘅性命都好寶貴，要好好珍惜。', confusables: ['生態', '絕種', '繁殖'] },
  { word: '資源', category: 'nature', level: 2, meaning: '大自然俾我哋用嘅食水、樹木同能源', sentence: '水係好珍貴嘅天然＿＿，刷牙要閂水喉。', fullSentence: '水係好珍貴嘅天然資源，刷牙要閂水喉。', confusables: ['環境', '自然', '生態'] },
  { word: '生態', category: 'nature', level: 3, meaning: '大自然入面所有生物同環境之間嘅關係', sentence: '濕地公園保留咗豐富嘅自然＿＿。', fullSentence: '濕地公園保留咗豐富嘅自然生態。', confusables: ['環境', '自然', '資源'] },
  { word: '棲息', category: 'nature', level: 3, meaning: '小動物喺安全地方停留休息同居住', sentence: '好多水鳥鍾意喺紅樹林＿＿。', fullSentence: '好多水鳥鍾意喺紅樹林棲息。', confusables: ['遷徙', '雀巢', '環境'] },
  { word: '繁殖', category: 'nature', level: 3, meaning: '動物或植物生出下一代，令數量變多', sentence: '春天係好多雀仔同昆蟲＿＿嘅季節。', fullSentence: '春天係好多雀仔同昆蟲繁殖嘅季節。', confusables: ['復育', '哺乳類', '卵'] },
  { word: '遷徙', category: 'nature', level: 3, meaning: '雀仔或動物隨住季節轉變去第二度生活', sentence: '冬天嚟到，候鳥會一齊向南方＿＿。', fullSentence: '冬天嚟到，候鳥會一齊向南方遷徙。', confusables: ['棲息', '絕種', '瀕臨'] },
  { word: '哺乳類', category: 'nature', level: 3, meaning: '飲媽媽奶水長大、通常有毛髮嘅動物類別', sentence: '海豚、貓貓同人類一樣都係＿＿動物。', fullSentence: '海豚、貓貓同人類一樣都係哺乳類動物。', confusables: ['昆蟲', '植物', '繁殖'] },
  { word: '瀕臨', category: 'nature', level: 3, meaning: '差唔多好快會去到危險或者消失嘅邊緣', sentence: '我哋要幫手保護＿＿消失嘅稀有動物。', fullSentence: '我哋要幫手保護瀕臨消失嘅稀有動物。', confusables: ['絕種', '復育', '棲息'] },
  { word: '絕種', category: 'nature', level: 3, meaning: '成種動物或植物喺地球上完全消失晒', sentence: '恐龍喺好耐以前已經＿＿喇。', fullSentence: '恐龍喺好耐以前已經絕種喇。', confusables: ['瀕臨', '復育', '性命'] },
  { word: '復育', category: 'nature', level: 3, meaning: '用心照顧同保護稀有生物，幫佢哋數量多返起嚟', sentence: '科學家用＿＿方法幫大熊貓增加數量。', fullSentence: '科學家用復育方法幫大熊貓增加數量。', confusables: ['保護', '繁殖', '絕種'] },

  // --- 2. 品德與社交心靈 (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: '歡笑', category: 'character', level: 1, meaning: '開開心心咁笑出聲', sentence: '公園入面充滿住小朋友嘅＿＿聲。', fullSentence: '公園入面充滿住小朋友嘅歡笑聲。', confusables: ['感謝', '陪伴', '善良'] },
  { word: '感謝', category: 'character', level: 1, meaning: '心入面多謝幫助過自己嘅人', sentence: '我想寫一張心意卡＿＿老師嘅教導。', fullSentence: '我想寫一張心意卡感謝老師嘅教導。', confusables: ['原諒', '欣賞', '支持'] },
  { word: '陪伴', category: 'character', level: 1, meaning: '留喺人哋身邊一齊玩或者傾偈', sentence: '放假有屋企人＿＿去行山好開心。', fullSentence: '放假有屋企人陪伴去行山好開心。', confusables: ['照顧', '支持', '傾訴'] },
  { word: '照顧', category: 'character', level: 1, meaning: '用心睇住同打理需要幫手嘅人或動物', sentence: '爸爸媽媽每日都好用心＿＿我長大。', fullSentence: '爸爸媽媽每日都好用心照顧我長大。', confusables: ['保護', '陪伴', '扶助'] },
  { word: '善良', category: 'character', level: 1, meaning: '心地好好、好樂意幫助人同小動物', sentence: '呢位＿＿嘅小朋友執起跌咗嘅錢交俾老師。', fullSentence: '呢位善良嘅小朋友執起跌咗嘅錢交俾老師。', confusables: ['品德', '慷慨', '謙卑'] },
  { word: '支持', category: 'character', level: 1, meaning: '企喺同一邊為人打氣同鼓勵', sentence: '跑步比賽時，同學喺旁邊大聲＿＿我。', fullSentence: '跑步比賽時，同學喺旁邊大聲支持我。', confusables: ['陪伴', '扶助', '感謝'] },
  { word: '原諒', category: 'character', level: 2, meaning: '朋友唔小心做錯事誠懇道歉後，唔再嬲佢', sentence: '朋友真心講對唔住，我決定＿＿佢。', fullSentence: '朋友真心講對唔住，我決定原諒佢。', confusables: ['包容', '接納', '感謝'] },
  { word: '勤奮', category: 'character', level: 2, meaning: '做事同讀書好努力、唔偷懶', sentence: '＿＿學習嘅同學，寫字越嚟越靚。', fullSentence: '勤奮學習嘅同學，寫字越嚟越靚。', confusables: ['善良', '品德', '謙卑'] },
  { word: '商量', category: 'character', level: 2, meaning: '大家一齊傾偈討論，決定點樣做最好', sentence: '小組做手工前，大家先一齊＿＿分工。', fullSentence: '小組做手工前，大家先一齊商量分工。', confusables: ['傾訴', '支持', '同理'] },
  { word: '付出', category: 'character', level: 2, meaning: '願意用時間、心機同愛心去幫別人', sentence: '多謝媽媽為屋企默默＿＿咗咁多心機。', fullSentence: '多謝媽媽為屋企默默付出咗咁多心機。', confusables: ['慷慨', '照顧', '支持'] },
  { word: '欣賞', category: 'character', level: 2, meaning: '覺得人哋做得好好、好靚，打從心底喜歡', sentence: '我好＿＿佢畫出嚟咁彩色嘅圖畫。', fullSentence: '我好欣賞佢畫出嚟咁彩色嘅圖畫。', confusables: ['感謝', '接納', '同理'] },
  { word: '扶助', category: 'character', level: 2, meaning: '伸出手幫一幫有困難、行唔穩嘅人', sentence: '我哋應該主動＿＿有需要嘅長輩。', fullSentence: '我哋應該主動扶助有需要嘅長輩。', confusables: ['照顧', '支持', '付出'] },
  { word: '接納', category: 'character', level: 2, meaning: '願意歡迎同接受唔同性格或新嚟嘅朋友', sentence: '班上所有同學都好熱情＿＿新轉校嚟嘅朋友。', fullSentence: '班上所有同學都好熱情接納新轉校嚟嘅朋友。', confusables: ['包容', '原諒', '欣賞'] },
  { word: '品德', category: 'character', level: 2, meaning: '一個人心地好唔好、有冇禮貌嘅好習慣', sentence: '有禮貌同誠實都係好重要嘅好＿＿。', fullSentence: '有禮貌同誠實都係好重要嘅好品德。', confusables: ['善良', '謙卑', '孝順'] },
  { word: '包容', category: 'character', level: 3, meaning: '體諒同接受別人嘅小缺點或唔同意見', sentence: '朋友之間互相＿＿，感情先會長久。', fullSentence: '朋友之間互相包容，感情先會長久。', confusables: ['原諒', '接納', '同理'] },
  { word: '傾訴', category: 'character', level: 3, meaning: '將心入面唔開心或者秘密講俾信任嘅人聽', sentence: '有心事可以同爸爸媽媽＿＿，唔好收埋。', fullSentence: '有心事可以同爸爸媽媽傾訴，唔好收埋。', confusables: ['商量', '陪伴', '同理'] },
  { word: '同理', category: 'character', level: 3, meaning: '試下企喺人哋角度去感受佢開心或難過', sentence: '學識＿＿朋友嘅感受，就會更識得體諒人。', fullSentence: '學識同理朋友嘅感受，就會更識得體諒人。', confusables: ['包容', '欣賞', '接納'] },
  { word: '慷慨', category: 'character', level: 3, meaning: '好大方咁同人分享自己嘅玩具或食物', sentence: '妹妹好＿＿咁請好朋友一齊食曲奇。', fullSentence: '妹妹好慷慨咁請好朋友一齊食曲奇。', confusables: ['付出', '善良', '謙卑'] },
  { word: '謙卑', category: 'character', level: 3, meaning: '做得好都唔自大、唔誇口，對人有禮貌', sentence: '佢拎咗冠軍都好＿＿，仲多謝大家幫忙。', fullSentence: '佢拎咗冠軍都好謙卑，仲多謝大家幫忙。', confusables: ['品德', '善良', '勤奮'] },
  { word: '厭惡', category: 'character', level: 3, meaning: '非常唔鍾意、好討厭一種壞行為或事物', sentence: '小朋友好＿＿喺街上面亂掉垃圾嘅行為。', fullSentence: '小朋友好厭惡喺街上面亂掉垃圾嘅行為。', confusables: ['害怕', '擔心', '害羞'] },

  // --- 3. 家庭生活與情緒 (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: '我的家', category: 'family', level: 1, meaning: '我同爸爸媽媽一齊住嘅溫暖屋企', sentence: '我好愛＿＿，入面充滿歡笑聲。', fullSentence: '我好愛我的家，入面充滿歡笑聲。', confusables: ['家庭', '客廳', '睡房'] },
  { word: '家庭', category: 'family', level: 1, meaning: '爸爸、媽媽同仔女一齊組成嘅溫暖屋企人', sentence: '每個溫暖嘅＿＿都互相照顧同支持。', fullSentence: '每個溫暖嘅家庭都互相照顧同支持。', confusables: ['我的家', '孝順', '客廳'] },
  { word: '客廳', category: 'family', level: 1, meaning: '屋企入面放梳化、大家一齊傾偈睇電視嘅地方', sentence: '飯後我哋一齊坐喺＿＿傾偈食生果。', fullSentence: '飯後我哋一齊坐喺客廳傾偈食生果。', confusables: ['睡房', '廚房', '浴室'] },
  { word: '睡房', category: 'family', level: 1, meaning: '屋企入面放睡床、夜晚瞓覺休息嘅房間', sentence: '夜晚刷完牙，我就返入＿＿瞓覺。', fullSentence: '夜晚刷完牙，我就返入睡房瞓覺。', confusables: ['客廳', '浴室', '廚房'] },
  { word: '浴室', category: 'family', level: 1, meaning: '屋企入面沖涼、刷牙同洗手嘅地方', sentence: '玩完波成身汗，要即刻入＿＿沖涼。', fullSentence: '玩完波成身汗，要即刻入浴室沖涼。', confusables: ['廚房', '睡房', '客廳'] },
  { word: '廚房', category: 'family', level: 2, meaning: '屋企入面煮飯、洗菜同整點心嘅地方', sentence: '媽媽喺＿＿煮緊香噴噴嘅晚餐。', fullSentence: '媽媽喺廚房煮緊香噴噴嘅晚餐。', confusables: ['浴室', '客廳', '睡房'] },
  { word: '害怕', category: 'family', level: 2, meaning: '心入面覺得好驚、唔敢行前', sentence: '唔使＿＿黑媽媽，爸爸媽媽喺你身邊。', fullSentence: '唔使害怕黑媽媽，爸爸媽媽喺你身邊。', confusables: ['擔心', '害羞', '厭惡'] },
  { word: '擔心', category: 'family', level: 2, meaning: '心入面好掛住、好驚發生唔好嘅事', sentence: '落咁大雨，媽媽好＿＿你返學淋濕身。', fullSentence: '落咁大雨，媽媽好擔心你返學淋濕身。', confusables: ['害怕', '害羞', '陪伴'] },
  { word: '害羞', category: 'family', level: 3, meaning: '見到陌生人覺得唔好意思、面紅紅唔敢出聲', sentence: '小妹妹第一日返學有啲＿＿，躲喺媽媽後面。', fullSentence: '小妹妹第一日返學有啲害羞，躲喺媽媽後面。', confusables: ['害怕', '擔心', '孝順'] },
  { word: '孝順', category: 'family', level: 3, meaning: '愛惜、尊敬爸爸媽媽同長輩，乖乖幫手', sentence: '＿＿父母嘅小朋友會幫手做簡單家務。', fullSentence: '孝順父母嘅小朋友會幫手做簡單家務。', confusables: ['善良', '品德', '家庭'] },

  // --- 4. 社區職業與節日 (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: '醫生', category: 'community', level: 1, meaning: '幫病人睇病同開藥，令大家恢復健康嘅人', sentence: '唔舒服發燒時，爸爸帶我去搵＿＿檢查。', fullSentence: '唔舒服發燒時，爸爸帶我去搵醫生檢查。', confusables: ['警察', '消防員', '郵差'] },
  { word: '警察', category: 'community', level: 1, meaning: '維持治安、指揮交通同保護市民安全嘅人', sentence: '迷路嘅時候可以向巡邏嘅＿＿叔叔求助。', fullSentence: '迷路嘅時候可以向巡邏嘅警察叔叔求助。', confusables: ['消防員', '醫生', '記者'] },
  { word: '消防員', category: 'community', level: 1, meaning: '揸紅車去救火同拯救被困人士嘅英雄', sentence: '警鐘一響，勇敢嘅＿＿即刻出發救火。', fullSentence: '警鐘一響，勇敢嘅消防員即刻出發救火。', confusables: ['警察', '醫生', '郵差'] },
  { word: '郵差', category: 'community', level: 2, meaning: '每日派送書信同包裹俾大家嘅工作人員', sentence: '＿＿叔叔今朝送咗一張生日卡去我屋企。', fullSentence: '郵差叔叔今朝送咗一張生日卡去我屋企。', confusables: ['記者', '警察', '醫生'] },
  { word: '記者', category: 'community', level: 2, meaning: '去現場採訪同報導新聞消息俾大家知嘅人', sentence: '＿＿姐姐揸住咪高峰訪問運動會冠軍。', fullSentence: '記者姐姐揸住咪高峰訪問運動會冠軍。', confusables: ['郵差', '警察', '主任'] },
  { word: '中秋節', category: 'community', level: 3, meaning: '農曆八月十五賞月、食月餅同玩燈籠嘅節日', sentence: '＿＿夜晚，我哋拎住燈籠去公園賞月。', fullSentence: '中秋節夜晚，我哋拎住燈籠去公園賞月。', confusables: ['國慶節', '幼高班', '家庭'] },
  { word: '國慶節', category: 'community', level: 3, meaning: '每年十月一日慶祝國家生日嘅喜慶節日', sentence: '＿＿期間，街上掛起紅旗又放煙花。', fullSentence: '國慶節期間，街上掛起紅旗又放煙花。', confusables: ['中秋節', '歡笑', '校長'] },

  // --- 5. 校園與個人資料 (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: '姓名', category: 'school', level: 1, meaning: '自己嘅全名，包含姓氏同名字', sentence: '做功課之前，記得喺上面寫低自己＿＿。', fullSentence: '做功課之前，記得喺上面寫低自己姓名。', confusables: ['班別', '學號', '日期'] },
  { word: '日期', category: 'school', level: 1, meaning: '寫清楚幾月幾號係邊一日', sentence: '寫日記嗰陣，最頂要記低今日嘅＿＿。', fullSentence: '寫日記嗰陣，最頂要記低今日嘅日期。', confusables: ['姓名', '班別', '學號'] },
  { word: '校長', category: 'school', level: 1, meaning: '帶領成間學校所有老師同學生嘅負責人', sentence: '朝早返學見到＿＿，我大聲講早晨！', fullSentence: '朝早返學見到校長，我大聲講早晨！', confusables: ['副校長', '主任', '班主任'] },
  { word: '班主任', category: 'school', level: 2, meaning: '每日喺課室照顧我哋、教我哋最多嘢嘅老師', sentence: '我哋班嘅＿＿每日都笑住迎接大家返學。', fullSentence: '我哋班嘅班主任每日都笑住迎接大家返學。', confusables: ['校長', '副校長', '主任'] },
  { word: '班別', category: 'school', level: 2, meaning: '自己所屬邊一班，例如幼高班甲班', sentence: '交表時要填好自己嘅＿＿同名。', fullSentence: '交表時要填好自己嘅班別同名。', confusables: ['姓名', '學號', '幼高班'] },
  { word: '幼高班', category: 'school', level: 2, meaning: '幼稚園最高一級（K3）準備升小學嘅班級', sentence: '我已經升上＿＿，就快成為小學生喇！', fullSentence: '我已經升上幼高班，就快成為小學生喇！', confusables: ['班別', '班主任', '姓名'] },
  { word: '主任', category: 'school', level: 3, meaning: '學校入面負責管理某個年級或部門嘅老師', sentence: '有活動安排唔清楚，老師會問＿＿意見。', fullSentence: '有活動安排唔清楚，老師會問主任意見。', confusables: ['校長', '副校長', '班主任'] },
  { word: '副校長', category: 'school', level: 3, meaning: '協助校長管理學校事務嘅重要負責人', sentence: '＿＿喺早會上鼓勵大家做個守禮好孩子。', fullSentence: '副校長喺早會上鼓勵大家做個守禮好孩子。', confusables: ['校長', '主任', '班主任'] },
  { word: '學號', category: 'school', level: 3, meaning: '每位學生喺班入面專屬嘅編號數字', sentence: '我排隊同交功課都會記得自己嘅＿＿。', fullSentence: '我排隊同交功課都會記得自己嘅學號。', confusables: ['姓名', '班別', '日期'] }
];

// =========================================================
// 學寫字專區 (8 個必寫生字：吹 吃 唱 姐 妹 好 你 們)
// =========================================================
const WRITE_CHAR_BANK = [
  { char: '吹', radical: '口', radicalName: '口字旁', level: 1, relatedWord: '吹風', meaning: '用力將氣從個口噴出嚟', sentence: '微風輕輕吹過樹葉。' },
  { char: '吃', radical: '口', radicalName: '口字旁', level: 1, relatedWord: '吃飯', meaning: '放食物落口咀嚼吞落肚', sentence: '我每日朝早都乖乖吃早餐。' },
  { char: '唱', radical: '口', radicalName: '口字旁', level: 2, relatedWord: '唱歌', meaning: '用好聽嘅聲音按旋律發出歌聲', sentence: '音樂堂我哋一齊大聲唱歌。' },
  { char: '姐', radical: '女', radicalName: '女字旁', level: 1, relatedWord: '姐姐', meaning: '比自己大嘅女仔親戚或屋企人', sentence: '姐姐每日都會陪我一齊睇故事書。' },
  { char: '妹', radical: '女', radicalName: '女字旁', level: 1, relatedWord: '妹妹', meaning: '比自己細嘅女仔親戚或屋企人', sentence: '妹妹笑起嚟好可愛。' },
  { char: '好', radical: '女', radicalName: '女字旁', level: 1, relatedWord: '好朋友', meaning: '善良、做得靚、令大家開心', sentence: '我同同學係一對好朋友。' },
  { char: '你', radical: '亻', radicalName: '單人旁', level: 1, relatedWord: '你好', meaning: '同對方講嘢時稱呼面前嘅人', sentence: '早晨！今日你好嗎？' },
  { char: '們', radical: '亻', radicalName: '單人旁', level: 2, relatedWord: '我們', meaning: '放喺代詞後面表示超過一個人', sentence: '我們一齊去公園玩啦！' }
];

// =========================================================
// 英文預設生字庫 (65 個生字｜按種類分組＋難度 Lv.1→Lv.3 遞進)
// =========================================================
const EN_CATEGORIES = [
  { id: 'all', label: '📚 All Topics' },
  { id: 'animals', label: '🐾 動物' },
  { id: 'food', label: '🍜 美食飲品' },
  { id: 'utensils', label: '🥢 餐具用品' },
  { id: 'numbers', label: '🔢 數字身體' },
  { id: 'places', label: '🏙️ 地方自然' },
  { id: 'story', label: '👑 故事人物' }
];

const DEFAULT_EN_BANK = [
  // --- 1. Animals (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: 'cat', category: 'animals', level: 1, zh: '貓', sentence: 'The cute cat is sleeping on the sofa.', confusables: ['dog', 'kitten', 'bird'] },
  { word: 'dog', category: 'animals', level: 1, zh: '狗', sentence: 'The friendly dog wags its tail.', confusables: ['cat', 'duck', 'rabbit'] },
  { word: 'bird', category: 'animals', level: 1, zh: '雀仔', sentence: 'A little bird sings in the green tree.', confusables: ['duck', 'cat', 'fish'] },
  { word: 'duck', category: 'animals', level: 1, zh: '鴨', sentence: 'The yellow duck swims in the pond.', confusables: ['bird', 'fish', 'dog'] },
  { word: 'fish', category: 'animals', level: 2, zh: '魚', sentence: 'Look at the colourful fish in the water.', confusables: ['dolphin', 'duck', 'frog'] },
  { word: 'rabbit', category: 'animals', level: 2, zh: '兔仔', sentence: 'The white rabbit has two long ears.', confusables: ['kitten', 'mouse', 'panda'] },
  { word: 'mouse', category: 'animals', level: 2, zh: '老鼠', sentence: 'The tiny mouse likes yellow cheese.', confusables: ['rabbit', 'kitten', 'lamb'] },
  { word: 'panda', category: 'animals', level: 2, zh: '熊貓', sentence: 'The black and white panda eats bamboo.', confusables: ['hippo', 'horse', 'rabbit'] },
  { word: 'horse', category: 'animals', level: 2, zh: '馬', sentence: 'The brown horse runs fast on the grass.', confusables: ['hippo', 'lamb', 'panda'] },
  { word: 'kitten', category: 'animals', level: 3, zh: '小貓', sentence: 'The baby kitten drinks warm milk.', confusables: ['cat', 'rabbit', 'lamb'] },
  { word: 'lamb', category: 'animals', level: 3, zh: '小羊', sentence: 'The soft white lamb plays on the farm.', confusables: ['kitten', 'horse', 'mouse'] },
  { word: 'hippo', category: 'animals', level: 3, zh: '河馬', sentence: 'The big hippo loves to cool down in water.', confusables: ['panda', 'horse', 'dolphin'] },
  { word: 'dolphin', category: 'animals', level: 3, zh: '海豚', sentence: 'A smart dolphin jumps out of the blue sea.', confusables: ['fish', 'hippo', 'duck'] },

  // --- 2. Food & Drinks (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: 'egg', category: 'food', level: 1, zh: '雞蛋', sentence: 'I eat a boiled egg every morning.', confusables: ['rice', 'bun', 'jam'] },
  { word: 'food', category: 'food', level: 1, zh: '食物', sentence: 'Wash your hands before eating good food.', confusables: ['dinner', 'rice', 'bun'] },
  { word: 'rice', category: 'food', level: 1, zh: '白飯', sentence: 'We eat warm rice with vegetables.', confusables: ['noodles', 'curry', 'bun'] },
  { word: 'jam', category: 'food', level: 1, zh: '果醬', sentence: 'Spread sweet strawberry jam on the bread.', confusables: ['bun', 'ice', 'curry'] },
  { word: 'bun', category: 'food', level: 1, zh: '餐包／小圓包', sentence: 'I have a soft steamed bun for breakfast.', confusables: ['egg', 'jam', 'pizza'] },
  { word: 'ice', category: 'food', level: 2, zh: '冰', sentence: 'Put some cold ice in your juice.', confusables: ['rain', 'jam', 'coffee'] },
  { word: 'cherry', category: 'food', level: 2, zh: '車釐子', sentence: 'The sweet red cherry sits on top of the cake.', confusables: ['jam', 'pizza', 'curry'] },
  { word: 'pizza', category: 'food', level: 2, zh: '薄餅', sentence: 'We share a hot cheese pizza at the party.', confusables: ['taco', 'hamburger', 'curry'] },
  { word: 'sushi', category: 'food', level: 2, zh: '壽司', sentence: 'Dad likes to eat fresh salmon sushi.', confusables: ['curry', 'rice', 'noodles'] },
  { word: 'curry', category: 'food', level: 2, zh: '咖哩', sentence: 'Warm chicken curry smells so good!', confusables: ['sushi', 'rice', 'taco'] },
  { word: 'coffee', category: 'food', level: 2, zh: '咖啡', sentence: 'Mum drinks a cup of hot coffee in the morning.', confusables: ['food', 'dinner', 'ice'] },
  { word: 'dinner', category: 'food', level: 2, zh: '晚餐', sentence: 'Our family sits together for dinner at seven.', confusables: ['food', 'yummy', 'hungry'] },
  { word: 'yummy', category: 'food', level: 3, zh: '好味／美味', sentence: 'This fruit tart tastes so yummy!', confusables: ['hungry', 'food', 'dinner'] },
  { word: 'hungry', category: 'food', level: 3, zh: '肚餓', sentence: 'I am hungry, let us eat some noodles.', confusables: ['yummy', 'dinner', 'food'] },
  { word: 'noodles', category: 'food', level: 3, zh: '麵條', sentence: 'Long noodles are fun to eat with chopsticks.', confusables: ['rice', 'dim sum', 'sushi'] },
  { word: 'dim sum', category: 'food', level: 3, zh: '點心', sentence: 'We go to a restaurant for Sunday dim sum.', confusables: ['noodles', 'sushi', 'bun'] },
  { word: 'taco', category: 'food', level: 3, zh: '墨西哥夾餅', sentence: 'The crunchy taco is filled with beef and corn.', confusables: ['pizza', 'hamburger', 'bun'] },
  { word: 'hamburger', category: 'food', level: 3, zh: '漢堡包', sentence: 'He ordered a big juicy hamburger.', confusables: ['pizza', 'taco', 'fish and chips'] },
  { word: 'fish and chips', category: 'food', level: 3, zh: '炸魚薯條', sentence: 'Crispy fish and chips is a famous snack.', confusables: ['hamburger', 'dim sum', 'pizza'] },

  // --- 3. Utensils & Objects (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: 'tap', category: 'utensils', level: 1, zh: '水龍頭', sentence: 'Turn off the tap after washing your hands.', confusables: ['net', 'bell', 'bowl'] },
  { word: 'net', category: 'utensils', level: 1, zh: '網', sentence: 'Catch the butterfly gently with a net.', confusables: ['tap', 'bell', 'cage'] },
  { word: 'bell', category: 'utensils', level: 1, zh: '鈴鐺／鐘聲', sentence: 'Ring the bright bell when class begins.', confusables: ['ball', 'net', 'tap'] },
  { word: 'bowl', category: 'utensils', level: 1, zh: '碗', sentence: 'Pour the hot soup into a clean bowl.', confusables: ['spoon', 'fork', 'knife'] },
  { word: 'fork', category: 'utensils', level: 2, zh: '叉', sentence: 'Use a fork to pick up the fruit pieces.', confusables: ['spoon', 'knife', 'bowl'] },
  { word: 'spoon', category: 'utensils', level: 2, zh: '匙羹', sentence: 'Eat your soup slowly with a spoon.', confusables: ['fork', 'bowl', 'knife'] },
  { word: 'knife', category: 'utensils', level: 2, zh: '刀', sentence: 'Be careful when an adult uses a knife.', confusables: ['fork', 'spoon', 'utensil'] },
  { word: 'dress', category: 'utensils', level: 2, zh: '連身裙', sentence: 'She wears a pretty pink dress to the party.', confusables: ['bell', 'letter', 'bowl'] },
  { word: 'ladder', category: 'utensils', level: 3, zh: '梯子', sentence: 'Climb the wooden ladder carefully step by step.', confusables: ['hammer', 'bridge', 'gate'] },
  { word: 'hammer', category: 'utensils', level: 3, zh: '鐵鎚', sentence: 'Dad uses a hammer to fix the wooden chair.', confusables: ['ladder', 'knife', 'utensil'] },
  { word: 'letter', category: 'utensils', level: 3, zh: '信件／字母', sentence: 'The postman puts a letter in our mailbox.', confusables: ['ladder', 'bell', 'school'] },
  { word: 'chopsticks', category: 'utensils', level: 3, zh: '筷子', sentence: 'We pick up rice and dim sum with chopsticks.', confusables: ['utensil', 'spoon', 'fork'] },
  { word: 'utensil', category: 'utensils', level: 3, zh: '餐具', sentence: 'A spoon or a fork is an eating utensil.', confusables: ['chopsticks', 'knife', 'bowl'] },

  // --- 4. Numbers & Body (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: 'five', category: 'numbers', level: 1, zh: '五 (5)', sentence: 'I have five fingers on one hand.', confusables: ['six', 'seven', 'eight'] },
  { word: 'six', category: 'numbers', level: 1, zh: '六 (6)', sentence: 'There are six little ducks on the grass.', confusables: ['five', 'seven', 'eight'] },
  { word: 'hand', category: 'numbers', level: 1, zh: '手', sentence: 'Raise your hand before speaking in class.', confusables: ['leg', 'knee', 'wrist'] },
  { word: 'seven', category: 'numbers', level: 2, zh: '七 (7)', sentence: 'There are seven days in one week.', confusables: ['six', 'five', 'eight'] },
  { word: 'leg', category: 'numbers', level: 2, zh: '腳／腿', sentence: 'A puppy runs fast on four strong legs.', confusables: ['hand', 'knee', 'wrist'] },
  { word: 'eight', category: 'numbers', level: 3, zh: '八 (8)', sentence: 'An octopus has eight long arms.', confusables: ['seven', 'six', 'five'] },
  { word: 'knee', category: 'numbers', level: 3, zh: '膝頭', sentence: 'Bend your knee when you jump down.', confusables: ['wrist', 'leg', 'hand'] },
  { word: 'wrist', category: 'numbers', level: 3, zh: '手腕', sentence: 'I wear a cute watch around my wrist.', confusables: ['knee', 'hand', 'leg'] },

  // --- 5. Places & Nature (Lv.1 -> Lv.2 -> Lv.3) ---
  { word: 'sun', category: 'places', level: 1, zh: '太陽', sentence: 'The bright sun shines in the morning sky.', confusables: ['rain', 'ice', 'city'] },
  { word: 'gate', category: 'places', level: 1, zh: '大門', sentence: 'Meet Mum at the green school gate.', confusables: ['bridge', 'cage', 'school'] },
  { word: 'rain', category: 'places', level: 2, zh: '雨', sentence: 'Open your umbrella when the rain falls.', confusables: ['sun', 'ice', 'bridge'] },
  { word: 'city', category: 'places', level: 2, zh: '城市', sentence: 'Many tall buildings stand in the busy city.', confusables: ['Macao', 'China', 'school'] },
  { word: 'China', category: 'places', level: 2, zh: '中國', sentence: 'Giant pandas live in China.', confusables: ['Macao', 'city', 'school'] },
  { word: 'Macao', category: 'places', level: 2, zh: '澳門', sentence: 'We live and study happily in Macao.', confusables: ['China', 'city', 'bridge'] },
  { word: 'school', category: 'places', level: 3, zh: '學校', sentence: 'We learn and play with friends at school.', confusables: ['city', 'gate', 'letter'] },
  { word: 'bridge', category: 'places', level: 3, zh: '橋', sentence: 'Cars drive across the long sea bridge.', confusables: ['gate', 'cage', 'city'] },
  { word: 'cage', category: 'places', level: 3, zh: '籠子', sentence: 'Wild birds belong in the sky, not in a cage.', confusables: ['gate', 'bridge', 'net'] },

  // --- 6. Story & People (Lv.2 -> Lv.3) ---
  { word: 'queen', category: 'story', level: 2, zh: '女皇', sentence: 'The kind queen wears a shining gold crown.', confusables: ['giant', 'treasure', 'dress'] },
  { word: 'giant', category: 'story', level: 3, zh: '巨人', sentence: 'The friendly giant is taller than a tree.', confusables: ['queen', 'treasure', 'bridge'] },
  { word: 'treasure', category: 'story', level: 3, zh: '寶藏', sentence: 'They found a hidden chest of golden treasure!', confusables: ['queen', 'giant', 'city'] }
];

// =========================================================
// 部首小火車題庫 (緊扣新詞庫＋8 個學寫字)
// =========================================================
const RADICAL_QUESTIONS = [
  { radical: '口', radicalName: '口字旁', radicalMeaning: '同「嘴巴、講嘢、呼吸」有關', target: '吹', targetWord: '吹風', distractors: ['姐', '你', '植'] },
  { radical: '口', radicalName: '口字旁', radicalMeaning: '同「張口食嘢」有關', target: '吃', targetWord: '吃飯', distractors: ['妹', '們', '家'] },
  { radical: '口', radicalName: '口字旁', radicalMeaning: '同「開口唱歌、發聲」有關', target: '唱', targetWord: '唱歌', distractors: ['好', '保', '睡'] },
  { radical: '女', radicalName: '女字旁', radicalMeaning: '同「女仔、屋企姐姐」有關', target: '姐', targetWord: '姐姐', distractors: ['吹', '你', '客'] },
  { radical: '女', radicalName: '女字旁', radicalMeaning: '同「女仔、屋企妹妹」有關', target: '妹', targetWord: '妹妹', distractors: ['吃', '們', '浴'] },
  { radical: '女', radicalName: '女字旁', radicalMeaning: '右邊加個子字，表示「美好、善良」', target: '好', targetWord: '好朋友', distractors: ['唱', '校', '謝'] },
  { radical: '亻', radicalName: '單人旁', radicalMeaning: '同「人、你我稱呼」有關', target: '你', targetWord: '你好', distractors: ['姐', '吹', '怕'] },
  { radical: '亻', radicalName: '單人旁', radicalMeaning: '同「人、保護愛惜」有關', target: '保', targetWord: '保護', distractors: ['蟲', '植', '感'] },
  { radical: '阝', radicalName: '雙耳旁', radicalMeaning: '同「陪伴喺人身邊」有關', target: '陪', targetWord: '陪伴', distractors: ['好', '妹', '吃'] },
  { radical: '氵', radicalName: '三點水', radicalMeaning: '同「水、沖涼清潔」有關', target: '浴', targetWord: '浴室', distractors: ['廚', '睡', '客'] },
  { radical: '氵', radicalName: '三點水', radicalMeaning: '同「用水救火滅火」有關', target: '消', targetWord: '消防員', distractors: ['警', '醫', '郵'] },
  { radical: '宀', radicalName: '寶蓋頭', radicalMeaning: '好似屋頂咁，同「屋企、家人」有關', target: '家', targetWord: '家庭', distractors: ['植', '蟲', '吹'] },
  { radical: '宀', radicalName: '寶蓋頭', radicalMeaning: '好似屋頂咁，同「房間」有關', target: '室', targetWord: '浴室', distractors: ['消', '陪', '你'] },
  { radical: '訁', radicalName: '言字旁', radicalMeaning: '同「說話、多謝人哋」有關', target: '謝', targetWord: '感謝', distractors: ['唱', '姐', '保'] },
  { radical: '木', radicalName: '木字旁', radicalMeaning: '同「樹木、花草生長」有關', target: '植', targetWord: '植物', distractors: ['蟲', '浴', '好'] },
  { radical: '虫', radicalName: '蟲字旁', radicalMeaning: '同「蝴蝶、蜜蜂等小蟲」有關', target: '蟲', targetWord: '昆蟲', distractors: ['植', '家', '吃'] }
];

// =========================================================
// 中英文可愛圖卡資料庫 (65 個英文 + 68 個中文專屬圖像)
// =========================================================
const CUSTOM_PIC_SVGS = {
  kitten: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><circle cx="40" cy="44" r="24" fill="#ffe6d1" stroke="#5a3821" stroke-width="3"/><polygon points="20,28 24,10 35,22" fill="#ffe6d1" stroke="#5a3821" stroke-width="3" stroke-linejoin="round"/><polygon points="60,28 56,10 45,22" fill="#ffe6d1" stroke="#5a3821" stroke-width="3" stroke-linejoin="round"/><circle cx="31" cy="41" r="3.6" fill="#3a2518"/><circle cx="49" cy="41" r="3.6" fill="#3a2518"/><polygon points="37,48 43,48 40,52" fill="#f47296"/><path d="M34 55 Q40 59 46 55" fill="none" stroke="#5a3821" stroke-width="2.5" stroke-linecap="round"/><circle cx="61" cy="61" r="8" fill="#f9739a" stroke="#5a3821" stroke-width="2.5"/></svg>`,
  jam: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><rect x="22" y="24" width="36" height="44" rx="10" fill="#ef4466" stroke="#5a3821" stroke-width="3"/><rect x="20" y="14" width="40" height="12" rx="5" fill="#fbbf24" stroke="#5a3821" stroke-width="3"/><rect x="28" y="36" width="24" height="20" rx="5" fill="#fff7ed"/><circle cx="40" cy="46" r="6" fill="#e11d48"/><path d="M36 40 L40 36 L44 40" fill="#22c55e"/></svg>`,
  bun: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><ellipse cx="40" cy="56" rx="28" ry="12" fill="#f3b268" stroke="#5a3821" stroke-width="3"/><path d="M14 52 Q16 22 40 22 Q64 22 66 52 Z" fill="#ffd28e" stroke="#5a3821" stroke-width="3"/><ellipse cx="32" cy="34" rx="2.2" ry="1.3" fill="#fffaf0"/><ellipse cx="42" cy="30" rx="2.2" ry="1.3" fill="#fffaf0"/><ellipse cx="49" cy="36" rx="2.2" ry="1.3" fill="#fffaf0"/></svg>`,
  hungry: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><circle cx="40" cy="42" r="26" fill="#fff7d6" stroke="#5a3821" stroke-width="3"/><circle cx="40" cy="42" r="18" fill="none" stroke="#e5c687" stroke-width="2" stroke-dasharray="4 3"/><path d="M22 22 L22 56 M18 22 L18 33 M26 22 L26 33" stroke="#7c8b99" stroke-width="2.5" stroke-linecap="round"/><path d="M58 22 L58 58" stroke="#7c8b99" stroke-width="2.5" stroke-linecap="round"/><circle cx="58" cy="24" r="5" fill="#9fb0bf" stroke="#5a3821" stroke-width="2"/></svg>`,
  dim_sum: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><ellipse cx="40" cy="58" rx="28" ry="10" fill="#d99b52" stroke="#5a3821" stroke-width="3"/><rect x="12" y="42" width="56" height="16" rx="6" fill="#e8b878" stroke="#5a3821" stroke-width="3"/><circle cx="31" cy="37" r="11" fill="#ffffff" stroke="#5a3821" stroke-width="2.8"/><circle cx="49" cy="37" r="11" fill="#ffffff" stroke="#5a3821" stroke-width="2.8"/><path d="M27 32 L31 28 L35 32 M45 32 L49 28 L53 32" fill="none" stroke="#d99b52" stroke-width="2"/></svg>`,
  fish_chips: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><ellipse cx="36" cy="52" rx="24" ry="12" fill="#f59e0b" stroke="#5a3821" stroke-width="3"/><rect x="44" y="18" width="6" height="24" rx="2" fill="#fde047" stroke="#5a3821" stroke-width="2"/><rect x="52" y="15" width="6" height="27" rx="2" fill="#fde047" stroke="#5a3821" stroke-width="2"/><rect x="60" y="21" width="6" height="22" rx="2" fill="#fde047" stroke="#5a3821" stroke-width="2"/><path d="M40 36 H68 L64 60 H44 Z" fill="#ef4444" stroke="#5a3821" stroke-width="2.5"/></svg>`,
  tap: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M16 34 H50 Q58 34 58 44 V48 H46 V44 H16 Z" fill="#94a3b8" stroke="#334155" stroke-width="3"/><rect x="28" y="20" width="16" height="7" rx="3" fill="#38bdf8" stroke="#334155" stroke-width="2.5"/><rect x="34" y="27" width="4" height="7" fill="#64748b"/><path d="M52 53 Q58 63 52 69 Q46 63 52 53 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/></svg>`,
  net: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><line x1="16" y1="64" x2="40" y2="40" stroke="#92400e" stroke-width="5" stroke-linecap="round"/><circle cx="49" cy="31" r="17" fill="#e0f2fe" fill-opacity="0.7" stroke="#2563eb" stroke-width="3.5"/><path d="M36 24 L62 38 M36 38 L62 24 M49 14 V48" stroke="#60a5fa" stroke-width="1.8"/></svg>`,
  fork: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><line x1="40" y1="42" x2="40" y2="68" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><path d="M29 14 V32 Q29 42 40 42 Q51 42 51 32 V14 M36 14 V32 M44 14 V32" fill="none" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  chopsticks: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><line x1="20" y1="64" x2="48" y2="14" stroke="#b45309" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="66" x2="62" y2="16" stroke="#d97706" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="58" r="7" fill="#fff7ed" stroke="#5a3821" stroke-width="2.5"/></svg>`,
  utensil: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M24 14 V30 Q24 37 29 37 Q34 37 34 30 V14 M29 14 V64" fill="none" stroke="#475569" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="51" cy="24" rx="7" ry="10" fill="#cbd5e1" stroke="#475569" stroke-width="3"/><line x1="51" y1="34" x2="51" y2="64" stroke="#475569" stroke-width="4" stroke-linecap="round"/></svg>`,
  knee: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M26 16 L46 38 Q51 43 45 50 L28 66" fill="none" stroke="#f5b895" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="42" r="9" fill="#ffe4d6" stroke="#d97706" stroke-width="2.5" stroke-dasharray="3 2"/></svg>`,
  wrist: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M18 46 H46 L58 36 L64 42 L54 54 H18 Z" fill="#f5b895" stroke="#5a3821" stroke-width="2.5"/><rect x="33" y="36" width="12" height="22" rx="4" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/><circle cx="39" cy="47" r="7" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5"/><path d="M39 44 V47 H42" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/></svg>`,
  gate: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><rect x="14" y="20" width="8" height="46" rx="2" fill="#92400e" stroke="#451a03" stroke-width="2.5"/><rect x="58" y="20" width="8" height="46" rx="2" fill="#92400e" stroke="#451a03" stroke-width="2.5"/><path d="M22 30 H58 M22 54 H58 M31 28 V58 M40 28 V58 M49 28 V58" stroke="#d97706" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  china: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><rect x="12" y="18" width="56" height="38" rx="6" fill="#ee1c25" stroke="#7f1d1d" stroke-width="2.5"/><polygon points="24,25 26,31 32,31 27,34 29,40 24,36 19,40 21,34 16,31 22,31" fill="#fde047"/><circle cx="37" cy="24" r="2.2" fill="#fde047"/><circle cx="41" cy="29" r="2.2" fill="#fde047"/><circle cx="41" cy="36" r="2.2" fill="#fde047"/><circle cx="37" cy="41" r="2.2" fill="#fde047"/><path d="M12 64 H68" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>`,
  macao: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M22 64 V32 L40 16 L58 32 V64 Z" fill="#f3e8d2" stroke="#5a3821" stroke-width="3" stroke-linejoin="round"/><rect x="33" y="46" width="14" height="18" rx="7" fill="#7c4a26"/><circle cx="40" cy="32" r="5" fill="#fbbf24" stroke="#5a3821" stroke-width="2"/><path d="M14 64 H66" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/></svg>`,
  bridge: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M10 48 H70" stroke="#b45309" stroke-width="5" stroke-linecap="round"/><path d="M14 48 Q40 18 66 48" fill="none" stroke="#d97706" stroke-width="4"/><line x1="25" y1="36" x2="25" y2="48" stroke="#92400e" stroke-width="2.5"/><line x1="40" y1="26" x2="40" y2="48" stroke="#92400e" stroke-width="2.5"/><line x1="55" y1="36" x2="55" y2="48" stroke="#92400e" stroke-width="2.5"/><path d="M10 60 Q25 54 40 60 T70 60" fill="none" stroke="#38bdf8" stroke-width="3.5"/></svg>`,
  cage: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><path d="M20 62 V36 Q20 18 40 18 Q60 18 60 36 V62 Z" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><line x1="30" y1="22" x2="30" y2="62" stroke="#d97706" stroke-width="2.5"/><line x1="40" y1="18" x2="40" y2="62" stroke="#d97706" stroke-width="2.5"/><line x1="50" y1="22" x2="50" y2="62" stroke="#d97706" stroke-width="2.5"/><line x1="18" y1="62" x2="62" y2="62" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>`,
  giant: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><circle cx="34" cy="24" r="12" fill="#fed7aa" stroke="#5a3821" stroke-width="2.8"/><rect x="20" y="36" width="28" height="28" rx="8" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2.8"/><circle cx="30" cy="23" r="2" fill="#3a2518"/><circle cx="38" cy="23" r="2" fill="#3a2518"/><path d="M30 29 Q34 32 38 29" fill="none" stroke="#5a3821" stroke-width="2" stroke-linecap="round"/><polygon points="60,44 52,60 68,60" fill="#22c55e" stroke="#14532d" stroke-width="2"/><rect x="58" y="60" width="4" height="6" fill="#78350f"/></svg>`,
  treasure: `<svg viewBox="0 0 80 80" class="pic-svg-icon" aria-hidden="true"><rect x="14" y="36" width="52" height="28" rx="6" fill="#b45309" stroke="#451a03" stroke-width="3"/><path d="M14 36 Q40 14 66 36 Z" fill="#d97706" stroke="#451a03" stroke-width="3"/><circle cx="30" cy="36" r="5" fill="#fde047" stroke="#a16207" stroke-width="2"/><circle cx="41" cy="34" r="5" fill="#fde047" stroke="#a16207" stroke-width="2"/><polygon points="52,29 57,36 47,36" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><rect x="36" y="42" width="8" height="10" rx="2" fill="#fde047" stroke="#451a03" stroke-width="2"/></svg>`
};

const EN_PICTURES = {
  cat: { emoji: '🐱', tone: 'pink' },
  dog: { emoji: '🐶', tone: 'warm' },
  bird: { emoji: '🐦', tone: 'blue' },
  duck: { emoji: '🦆', tone: 'warm' },
  fish: { emoji: '🐠', tone: 'blue' },
  rabbit: { emoji: '🐰', tone: 'pink' },
  mouse: { emoji: '🐭', tone: 'lav' },
  panda: { emoji: '🐼', tone: 'mint' },
  horse: { emoji: '🐴', tone: 'warm' },
  kitten: { svg: 'kitten', tone: 'pink' },
  lamb: { emoji: '🐑', tone: 'blue' },
  hippo: { emoji: '🦛', tone: 'lav' },
  dolphin: { emoji: '🐬', tone: 'blue' },
  egg: { emoji: '🥚', tone: 'warm' },
  food: { emoji: '🍱', tone: 'warm' },
  rice: { emoji: '🍚', tone: 'mint' },
  jam: { svg: 'jam', tone: 'pink' },
  bun: { svg: 'bun', tone: 'warm' },
  ice: { emoji: '🧊', tone: 'blue' },
  cherry: { emoji: '🍒', tone: 'pink' },
  pizza: { emoji: '🍕', tone: 'warm' },
  sushi: { emoji: '🍣', tone: 'pink' },
  curry: { emoji: '🍛', tone: 'warm' },
  coffee: { emoji: '☕', tone: 'warm' },
  dinner: { emoji: '🍽️', tone: 'lav' },
  yummy: { emoji: '😋', tone: 'warm' },
  hungry: { svg: 'hungry', tone: 'mint' },
  noodles: { emoji: '🍜', tone: 'warm' },
  'dim sum': { svg: 'dim_sum', tone: 'warm' },
  taco: { emoji: '🌮', tone: 'mint' },
  hamburger: { emoji: '🍔', tone: 'warm' },
  'fish and chips': { svg: 'fish_chips', tone: 'warm' },
  tap: { svg: 'tap', tone: 'blue' },
  net: { svg: 'net', tone: 'blue' },
  bell: { emoji: '🔔', tone: 'warm' },
  bowl: { emoji: '🥣', tone: 'blue' },
  fork: { svg: 'fork', tone: 'mint' },
  spoon: { emoji: '🥄', tone: 'mint' },
  knife: { emoji: '🔪', tone: 'lav' },
  dress: { emoji: '👗', tone: 'pink' },
  ladder: { emoji: '🪜', tone: 'warm' },
  hammer: { emoji: '🔨', tone: 'lav' },
  letter: { emoji: '✉️', tone: 'pink' },
  chopsticks: { svg: 'chopsticks', tone: 'warm' },
  utensil: { svg: 'utensil', tone: 'mint' },
  five: { emoji: '5️⃣', tone: 'blue' },
  six: { emoji: '6️⃣', tone: 'mint' },
  hand: { emoji: '🖐️', tone: 'warm' },
  seven: { emoji: '7️⃣', tone: 'lav' },
  leg: { emoji: '🦵', tone: 'warm' },
  eight: { emoji: '8️⃣', tone: 'pink' },
  knee: { svg: 'knee', tone: 'warm' },
  wrist: { svg: 'wrist', tone: 'blue' },
  sun: { emoji: '☀️', tone: 'warm' },
  gate: { svg: 'gate', tone: 'warm' },
  rain: { emoji: '🌧️', tone: 'blue' },
  city: { emoji: '🏙️', tone: 'blue' },
  China: { svg: 'china', tone: 'pink' },
  Macao: { svg: 'macao', tone: 'mint' },
  school: { emoji: '🏫', tone: 'warm' },
  bridge: { svg: 'bridge', tone: 'blue' },
  cage: { svg: 'cage', tone: 'warm' },
  queen: { emoji: '👸', tone: 'lav' },
  giant: { svg: 'giant', tone: 'blue' },
  treasure: { svg: 'treasure', tone: 'warm' }
};

const ZH_PICTURES = {
  '兩': { emoji: '✌️', tone: 'mint' },
  '爬': { emoji: '🐢', tone: 'mint' },
  '植物': { emoji: '🪴', tone: 'mint' },
  '自然': { emoji: '🏞️', tone: 'mint' },
  '昆蟲': { emoji: '🦋', tone: 'mint' },
  '雀巢': { emoji: '🪺', tone: 'warm' },
  '叢': { emoji: '🌿', tone: 'mint' },
  '卵': { emoji: '🥚', tone: 'warm' },
  '胎': { svg: 'kitten', tone: 'pink' },
  '保護': { emoji: '🛡️', tone: 'blue' },
  '環境': { emoji: '🌍', tone: 'mint' },
  '餵飼': { emoji: '🥣', tone: 'warm' },
  '性命': { emoji: '💓', tone: 'pink' },
  '資源': { emoji: '💧', tone: 'blue' },
  '生態': { emoji: '🌳', tone: 'mint' },
  '棲息': { emoji: '🐦', tone: 'blue' },
  '繁殖': { emoji: '🐣', tone: 'warm' },
  '遷徙': { emoji: '🦢', tone: 'blue' },
  '哺乳類': { emoji: '🐬', tone: 'blue' },
  '瀕臨': { emoji: '🐼', tone: 'lav' },
  '絕種': { emoji: '🦕', tone: 'lav' },
  '復育': { emoji: '🌱', tone: 'mint' },
  '歡笑': { emoji: '😄', tone: 'warm' },
  '感謝': { emoji: '🙏', tone: 'pink' },
  '陪伴': { emoji: '🤝', tone: 'warm' },
  '照顧': { emoji: '🫶', tone: 'pink' },
  '善良': { emoji: '😇', tone: 'mint' },
  '支持': { emoji: '📣', tone: 'blue' },
  '原諒': { emoji: '🕊️', tone: 'blue' },
  '勤奮': { emoji: '📖', tone: 'warm' },
  '商量': { emoji: '💬', tone: 'blue' },
  '付出': { emoji: '🎁', tone: 'pink' },
  '欣賞': { emoji: '👏', tone: 'warm' },
  '扶助': { emoji: '🦯', tone: 'mint' },
  '接納': { emoji: '🫂', tone: 'lav' },
  '品德': { emoji: '🌟', tone: 'warm' },
  '包容': { emoji: '🌈', tone: 'lav' },
  '傾訴': { emoji: '🗣️', tone: 'blue' },
  '同理': { emoji: '💝', tone: 'pink' },
  '慷慨': { emoji: '🍪', tone: 'warm' },
  '謙卑': { emoji: '🙇', tone: 'mint' },
  '厭惡': { emoji: '😖', tone: 'lav' },
  '我的家': { emoji: '🏡', tone: 'warm' },
  '家庭': { emoji: '👨‍👩‍👧', tone: 'pink' },
  '客廳': { emoji: '🛋️', tone: 'warm' },
  '睡房': { emoji: '🛏️', tone: 'lav' },
  '浴室': { emoji: '🛁', tone: 'blue' },
  '廚房': { emoji: '🍳', tone: 'warm' },
  '害怕': { emoji: '😨', tone: 'lav' },
  '擔心': { emoji: '😟', tone: 'blue' },
  '害羞': { emoji: '😳', tone: 'pink' },
  '孝順': { emoji: '🍵', tone: 'mint' },
  '醫生': { emoji: '🩺', tone: 'blue' },
  '警察': { emoji: '👮', tone: 'blue' },
  '消防員': { emoji: '🚒', tone: 'pink' },
  '郵差': { emoji: '📮', tone: 'mint' },
  '記者': { emoji: '🎤', tone: 'lav' },
  '中秋節': { emoji: '🥮', tone: 'warm' },
  '國慶節': { emoji: '🎆', tone: 'pink' },
  '姓名': { emoji: '🪪', tone: 'blue' },
  '日期': { emoji: '📅', tone: 'warm' },
  '校長': { emoji: '🏫', tone: 'mint' },
  '班主任': { emoji: '👩‍🏫', tone: 'pink' },
  '班別': { emoji: '🏷️', tone: 'blue' },
  '幼高班': { emoji: '🎓', tone: 'lav' },
  '主任': { emoji: '📋', tone: 'warm' },
  '副校長': { emoji: '🏅', tone: 'mint' },
  '學號': { emoji: '#️⃣', tone: 'blue' }
};

function getWordPictureSpec(word, isEn = false) {
  if (!word) return null;
  if (isEn) {
    return EN_PICTURES[word] || EN_PICTURES[String(word).toLowerCase()] || { emoji: '📘', tone: 'blue' };
  }
  return ZH_PICTURES[word] || { emoji: '🏮', tone: 'warm' };
}

function getWordPictureKey(word, isEn = false) {
  const spec = getWordPictureSpec(word, isEn);
  if (!spec) return '';
  return spec.svg ? `svg:${spec.svg}` : `em:${spec.emoji}`;
}

function renderWordPictureHTML(word, isEn = false, size = 'md', extraClass = '') {
  const spec = getWordPictureSpec(word, isEn);
  if (!spec) return '';
  const inner = spec.svg && CUSTOM_PIC_SVGS[spec.svg]
    ? CUSTOM_PIC_SVGS[spec.svg]
    : `<span class="pic-emoji-icon" aria-hidden="true">${spec.emoji || '🌟'}</span>`;
  return `<div class="word-pic-badge size-${size} tone-${spec.tone || 'warm'} ${extraClass}">${inner}</div>`;
}

function pickUniquePictureDistractors(targetItem, pool, count = 3, isEn = false) {
  const targetWord = String(targetItem.word || '').toLowerCase();
  const usedKeys = new Set([getWordPictureKey(targetItem.word, isEn)]);
  const chosen = [];

  const tryAdd = (candidate) => {
    if (!candidate || chosen.length >= count) return;
    const cw = String(candidate.word || '').toLowerCase();
    if (!cw || cw === targetWord) return;
    if (chosen.some((x) => String(x.word).toLowerCase() === cw)) return;
    const pk = getWordPictureKey(candidate.word, isEn);
    if (pk && usedKeys.has(pk)) return;
    if (pk) usedKeys.add(pk);
    chosen.push(candidate);
  };

  (targetItem.confusables || []).forEach((cw) => {
    const found = pool.find((p) => String(p.word).toLowerCase() === String(cw).toLowerCase());
    if (found) tryAdd(found);
  });

  shuffle(pool).forEach((cand) => tryAdd(cand));
  return chosen.slice(0, count);
}

const state = {
  stars: 0,
  honey: 0,
  activeCat: 'captain',
  catFedCounts: {},
  dailyWish: { date: '', count: 0, claimed: false },
  unlockedOutfits: [],
  unlockedAccessories: [],
  catWardrobe: {
    captain: { outfit: null, eyes: null, ear: null },
    cousin_sis: { outfit: null, eyes: null, ear: null },
    cousin_bro: { outfit: null, eyes: null, ear: null }
  },
  unlockedStickers: [],
  learnedWords: [],
  wordStats: {},
  customWords: [],
  enLearnedWords: [],
  enWordStats: {},
  customEnRaw: '',
  customEnWords: [],
  replaceEnDefaults: false,
  activeZone: 'zh',
  soundEnabled: true,
  currentMode: null,
  questions: [],
  qIndex: 0,
  roundWords: [],
  answeredCorrectly: false,
  learnTopic: 'unlearned',
  enLearnTopic: 'unlearned',
  zhCategory: 'all',
  zhLevel: 'progressive',
  enCategory: 'all',
  enLevel: 'progressive',
  sessionLearnedZh: [],
  sessionLearnedEn: [],
  reviewConfig: { scope: 'learned', style: 'mixed', count: 32, selectedWords: [] },
  enReviewConfig: { scope: 'learned', style: 'mixed', count: 32, selectedWords: [] },
  examStartedAt: 0,
  roundStartedAt: 0,
  reviewResults: []
};

// =========================================================
// MP3 Voice Preloader + Anti-Overlap + Safari Gesture Unlock
// =========================================================
const voiceAudioPools = {
  welcome: [],
  correct: [],
  wrong: [],
  win: []
};
const allVoiceAudios = [];
const prefetchedAudioUrls = new Set();
const sharedVoiceAudio = new Audio(SILENT_WAV_DATA_URI);
sharedVoiceAudio.preload = 'auto';
sharedVoiceAudio.playsInline = true;
sharedVoiceAudio._lastSrc = '';
allVoiceAudios.push(sharedVoiceAudio);

let activeVoiceAudio = null;
let audioUnlocked = false;
let playedWelcomeOnce = false;
let audioCtx = null;

function prefetchAudioSrc(src) {
  if (!src || prefetchedAudioUrls.has(src)) return;
  prefetchedAudioUrls.add(src);
  if (typeof fetch === 'function') {
    fetch(src).catch(() => {});
  }
}

function getZhTeachAudio(word) {
  const idx = VOCAB_BANK.findIndex((it) => it.word === word);
  if (idx < 0) return null;
  const pad = String(idx).padStart(2, '0');
  return {
    hk: `audio/teach/zh_hk_${pad}.mp3?v=3`,
    tw: `audio/teach/zh_tw_${pad}.mp3?v=3`,
    mean: `audio/teach/zh_mean_${pad}.mp3?v=1`,
    sent: `audio/teach/zh_sent_${pad}.mp3?v=3`
  };
}

function getZhWriteAudio(ch) {
  const idx = WRITE_CHAR_BANK.findIndex((it) => it.char === ch);
  if (idx < 0) return null;
  const pad = String(idx).padStart(2, '0');
  return {
    hk: `audio/write/char_hk_${pad}.mp3?v=3`,
    tw: `audio/write/char_tw_${pad}.mp3?v=3`,
    sent: `audio/write/char_sent_${pad}.mp3?v=3`
  };
}

function getZhQuizAudio(word) {
  const idx = VOCAB_BANK.findIndex((it) => it.word === word);
  if (idx < 0) return 'audio/quiz/custom_zh_prompt.mp3?v=3';
  const pad = String(idx).padStart(2, '0');
  return `audio/quiz/zh_q_${pad}.mp3?v=4`;
}

function getRadicalQuizAudio(q) {
  if (!q) return null;
  const idx = RADICAL_QUESTIONS.findIndex((it) => it.radical === q.radical && it.target === q.target);
  if (idx < 0) return null;
  const pad = String(idx).padStart(2, '0');
  return `audio/quiz/rad_${pad}.mp3?v=3`;
}

function getEnTeachAudio(word) {
  const lower = String(word || '').toLowerCase();
  const idx = DEFAULT_EN_BANK.findIndex((it) => it.word.toLowerCase() === lower);
  if (idx < 0) return null;
  const pad = String(idx).padStart(2, '0');
  return {
    word: `audio/teach/en_w_${pad}.mp3?v=3`,
    zh: `audio/quiz/en_q_${pad}.mp3?v=3`,
    sent: `audio/teach/en_s_${pad}.mp3?v=3`
  };
}

function getEnQuizAudio(word) {
  const lower = String(word || '').toLowerCase();
  const idx = DEFAULT_EN_BANK.findIndex((it) => it.word.toLowerCase() === lower);
  if (idx < 0) return 'audio/quiz/custom_en_prompt.mp3?v=3';
  const pad = String(idx).padStart(2, '0');
  return `audio/quiz/en_q_${pad}.mp3?v=3`;
}

function getEnSpellAudio(word) {
  const ta = getEnTeachAudio(word);
  return ta ? ta.word : 'audio/quiz/custom_en_spell.mp3?v=3';
}

let spellPlaybackTimers = [];

function stopSpellPlayback() {
  if (spellPlaybackTimers.length) {
    spellPlaybackTimers.forEach((id) => clearTimeout(id));
    spellPlaybackTimers = [];
  }
  document.querySelectorAll('.en-letter-pill.is-active-letter').forEach((el) => {
    el.classList.remove('is-active-letter');
  });
}

function getEnLetterAudio(ch) {
  const lower = String(ch || '').toLowerCase();
  if (!/^[a-z]$/.test(lower)) return null;
  return `audio/teach/letter_${lower}.mp3?v=1`;
}

function prefetchRoundAudio(startIndex = 0, windowSize = 6) {
  (state.questions || []).slice(startIndex, startIndex + windowSize).forEach((q) => {
    if (!q) return;
    if (q.char && q.relatedWord) {
      const wa = getZhWriteAudio(q.char);
      if (wa) {
        prefetchAudioSrc(wa.hk);
        prefetchAudioSrc(wa.tw);
        prefetchAudioSrc(wa.sent);
      }
      return;
    }
    if (q.radical && q.target) {
      prefetchAudioSrc(getRadicalQuizAudio(q));
      if (q.targetWord) {
        const ta = getZhTeachAudio(q.targetWord);
        if (ta) prefetchAudioSrc(ta.hk);
      }
      return;
    }
    if (q.word && q.zh !== undefined) {
      prefetchAudioSrc(getEnQuizAudio(q.word));
      const ea = getEnTeachAudio(q.word);
      if (ea) {
        prefetchAudioSrc(ea.word);
        prefetchAudioSrc(ea.sent);
      }
      return;
    }
    if (q.word) {
      prefetchAudioSrc(getZhQuizAudio(q.word));
      const za = getZhTeachAudio(q.word);
      if (za) {
        prefetchAudioSrc(za.hk);
        prefetchAudioSrc(za.mean);
        prefetchAudioSrc(za.sent);
      }
    }
  });
}

let followupVoiceTimer = null;

function clearFollowupVoice() {
  if (followupVoiceTimer) {
    clearTimeout(followupVoiceTimer);
    followupVoiceTimer = null;
  }
  sharedVoiceAudio.onended = null;
}

function playAudioSrc(src, nextSrc = null, pauseMs = 280) {
  if (!state.soundEnabled || !src) return;
  clearFollowupVoice();
  unlockAudioForSafari(sharedVoiceAudio);
  stopAllVoices(sharedVoiceAudio);
  activeVoiceAudio = sharedVoiceAudio;
  if (nextSrc) {
    const token = `${src}::${Date.now()}`;
    sharedVoiceAudio._seqToken = token;
    sharedVoiceAudio.onended = () => {
      if (sharedVoiceAudio._seqToken !== token || !state.soundEnabled) return;
      followupVoiceTimer = setTimeout(() => {
        followupVoiceTimer = null;
        if (sharedVoiceAudio._seqToken === token && state.soundEnabled) {
          playAudioSrc(nextSrc);
        }
      }, pauseMs);
    };
  } else {
    sharedVoiceAudio._seqToken = null;
  }
  try {
    sharedVoiceAudio.muted = false;
    if (sharedVoiceAudio._lastSrc !== src) {
      sharedVoiceAudio._lastSrc = src;
      sharedVoiceAudio.src = src;
    } else if (sharedVoiceAudio.readyState >= 1) {
      sharedVoiceAudio.currentTime = 0;
    }
    const p = sharedVoiceAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (_) {}
}

function preloadVoiceClips() {
  Object.keys(VOICE_CLIP_PATHS).forEach((category) => {
    voiceAudioPools[category] = VOICE_CLIP_PATHS[category].map((src) => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.playsInline = true;
      audio.load();
      allVoiceAudios.push(audio);
      return audio;
    });
  });
}

function stopAllVoices(exceptAudio = null) {
  if (!exceptAudio) {
    clearFollowupVoice();
    sharedVoiceAudio._seqToken = null;
  }
  if (exceptAudio !== activeVoiceAudio) {
    activeVoiceAudio = null;
  }
  allVoiceAudios.forEach((audio) => {
    if (audio === exceptAudio) return;
    try {
      audio.pause();
      if (audio.readyState >= 1) audio.currentTime = 0;
    } catch (_) {}
  });
}

function ensureAudioContext() {
  if (!state.soundEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function unlockAudioForSafari(skipAudio = null) {
  ensureAudioContext();
  if (audioUnlocked) return;

  let attemptedAny = false;
  allVoiceAudios.forEach((audio) => {
    if (audio === skipAudio || audio === activeVoiceAudio) return;
    attemptedAny = true;
    try {
      const prevMuted = audio.muted;
      audio.muted = true;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          audioUnlocked = true;
          if (audio !== activeVoiceAudio) {
            audio.pause();
            if (audio.readyState >= 1) audio.currentTime = 0;
          }
          audio.muted = prevMuted;
        }).catch(() => {
          audio.muted = prevMuted;
        });
      } else {
        audioUnlocked = true;
        if (audio !== activeVoiceAudio) {
          audio.pause();
          if (audio.readyState >= 1) audio.currentTime = 0;
        }
        audio.muted = prevMuted;
      }
    } catch (_) {}
  });
  if (!attemptedAny) audioUnlocked = true;
}

function playVoiceCue(category) {
  if (!state.soundEnabled) return;
  const list = voiceAudioPools[category];
  if (!list || list.length === 0) return;

  const chosen = list[Math.floor(Math.random() * list.length)];
  unlockAudioForSafari(chosen);
  stopAllVoices(chosen);
  activeVoiceAudio = chosen;

  try {
    chosen.muted = false;
    if (chosen.readyState >= 1) chosen.currentTime = 0;
    const p = chosen.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  } catch (_) {}
}

function playTone(freq, duration = 0.12, type = 'sine', delay = 0, volume = 0.1) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playPopSfx() {
  playTone(480, 0.07, 'sine', 0, 0.08);
}

function playSuccessCue() {
  playTone(587.33, 0.09, 'triangle', 0, 0.09);
  playVoiceCue('correct');
  if (els.screenGame && els.screenGame.classList.contains('active')) {
    setCompanionReaction('cheer');
  }
}

function playWrongCue() {
  playTone(311.13, 0.1, 'sine', 0, 0.07);
  playVoiceCue('wrong');
  if (els.screenGame && els.screenGame.classList.contains('active')) {
    setCompanionReaction('comfort');
  }
}

function playWinCue() {
  playTone(523.25, 0.12, 'triangle', 0, 0.1);
  playTone(659.25, 0.12, 'triangle', 0.08, 0.1);
  playVoiceCue('win');
}

// =========================================================
// HanziWriter Loader
// =========================================================
let hanziWriterPromise = null;

function loadHanziWriter() {
  if (window.HanziWriter) return Promise.resolve(window.HanziWriter);
  if (hanziWriterPromise) return hanziWriterPromise;

  hanziWriterPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5/dist/hanzi-writer.min.js';
    script.async = true;
    const timer = setTimeout(() => resolve(null), 2600);
    script.onload = () => {
      clearTimeout(timer);
      resolve(window.HanziWriter || null);
    };
    script.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return hanziWriterPromise;
}

// =========================================================
// Storage & Vocabulary Helpers
// =========================================================
function parseCustomEnText(raw) {
  const result = [];
  const seen = new Set();
  const lines = raw.split(/\n+/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const pairMatch = line.match(/^([A-Za-z][A-Za-z\s'-]{0,30})\s*[-–—:：=,，\t]\s*(.+)$/)
      || line.match(/^([A-Za-z][A-Za-z'-]{0,24})\s+([^\x00-\x7F].+)$/);

    if (pairMatch) {
      const w = pairMatch[1].trim().toLowerCase();
      const zh = pairMatch[2].trim();
      if (w && !seen.has(w)) {
        seen.add(w);
        result.push({ word: w, zh, sentence: '', confusables: [] });
      }
      continue;
    }

    const tokens = line.split(/[,，;；\s]+/).map((t) => t.trim().toLowerCase()).filter((t) => /^[a-z][a-z'-]*$/.test(t));
    for (const tok of tokens) {
      if (!seen.has(tok)) {
        seen.add(tok);
        result.push({ word: tok, zh: '', sentence: '', confusables: [] });
      }
    }
  }
  return result;
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('hanzi_adventure_v3');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (typeof parsed.stars === 'number') state.stars = parsed.stars;
    if (typeof parsed.honey === 'number') state.honey = parsed.honey;
    if (typeof parsed.activeCat === 'string' && CATS.some((c) => c.id === parsed.activeCat)) {
      state.activeCat = parsed.activeCat;
    }
    if (parsed.catFedCounts && typeof parsed.catFedCounts === 'object') {
      state.catFedCounts = parsed.catFedCounts;
    }
    if (parsed.dailyWish && typeof parsed.dailyWish === 'object') {
      state.dailyWish = {
        date: typeof parsed.dailyWish.date === 'string' ? parsed.dailyWish.date : '',
        count: typeof parsed.dailyWish.count === 'number' ? parsed.dailyWish.count : 0,
        claimed: Boolean(parsed.dailyWish.claimed)
      };
    }
    if (Array.isArray(parsed.unlockedOutfits)) {
      state.unlockedOutfits = parsed.unlockedOutfits.filter((id) => CAT_OUTFITS.some((o) => o.id === id));
    }
    if (Array.isArray(parsed.unlockedAccessories)) {
      // Preserve clean accessories & migrate legacy crown/bow to new outfit/ear_bow
      const validAccs = parsed.unlockedAccessories.filter((id) => CAT_ACCESSORIES.some((a) => a.id === id));
      if (parsed.unlockedAccessories.includes('bow') && !validAccs.includes('ear_bow')) validAccs.push('ear_bow');
      if (parsed.unlockedAccessories.includes('crown') && !state.unlockedOutfits.includes('royal')) {
        state.unlockedOutfits.push('royal');
      }
      state.unlockedAccessories = validAccs;
    }
    if (parsed.catWardrobe && typeof parsed.catWardrobe === 'object') {
      CATS.forEach((c) => {
        const entry = parsed.catWardrobe[c.id];
        if (entry && typeof entry === 'object') {
          state.catWardrobe[c.id] = {
            outfit: CAT_OUTFITS.some((o) => o.id === entry.outfit) ? entry.outfit : null,
            eyes: CAT_ACCESSORIES.some((a) => a.id === entry.eyes && a.slot === 'eyes') ? entry.eyes : null,
            ear: CAT_ACCESSORIES.some((a) => a.id === entry.ear && a.slot === 'ear') ? entry.ear : null
          };
        }
      });
    }
    if (Array.isArray(parsed.unlockedStickers)) state.unlockedStickers = parsed.unlockedStickers;
    if (Array.isArray(parsed.learnedWords)) state.learnedWords = parsed.learnedWords;
    if (parsed.wordStats && typeof parsed.wordStats === 'object') state.wordStats = parsed.wordStats;
    if (Array.isArray(parsed.customWords)) state.customWords = parsed.customWords;
    if (Array.isArray(parsed.enLearnedWords)) state.enLearnedWords = parsed.enLearnedWords;
    if (parsed.enWordStats && typeof parsed.enWordStats === 'object') state.enWordStats = parsed.enWordStats;
    if (typeof parsed.customEnRaw === 'string') {
      state.customEnRaw = parsed.customEnRaw;
      state.customEnWords = parseCustomEnText(parsed.customEnRaw);
    }
    if (typeof parsed.replaceEnDefaults === 'boolean') state.replaceEnDefaults = parsed.replaceEnDefaults;
    if (typeof parsed.zhCategory === 'string') state.zhCategory = parsed.zhCategory;
    if (typeof parsed.zhLevel === 'string') state.zhLevel = parsed.zhLevel;
    if (typeof parsed.enCategory === 'string') state.enCategory = parsed.enCategory;
    if (typeof parsed.enLevel === 'string') state.enLevel = parsed.enLevel;
    if (parsed.activeZone === 'zh' || parsed.activeZone === 'en') state.activeZone = parsed.activeZone;
    if (typeof parsed.soundEnabled === 'boolean') state.soundEnabled = parsed.soundEnabled;

    // Prune obsolete words from earlier curriculum versions so ghosts with empty meanings never appear
    const validZh = new Set([
      ...getAllVocabPool().map((it) => it.word),
      ...WRITE_CHAR_BANK.map((it) => it.char)
    ]);
    state.learnedWords = (state.learnedWords || []).filter((w) => {
      if (!w || !w.text) return false;
      if (validZh.has(w.text)) return true;
      const m = w.text.match(/\(([^)]+)\)/);
      return Boolean(m && validZh.has(m[1]));
    });
    const validEn = new Set(getAllEnglishPool().map((it) => it.word.toLowerCase()));
    state.enLearnedWords = (state.enLearnedWords || []).filter((w) => w && w.word && validEn.has(w.word.toLowerCase()));
  } catch (_) {}
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      stars: state.stars,
      honey: state.honey,
      activeCat: state.activeCat,
      catFedCounts: state.catFedCounts,
      dailyWish: state.dailyWish,
      unlockedOutfits: state.unlockedOutfits,
      unlockedAccessories: state.unlockedAccessories,
      catWardrobe: state.catWardrobe,
      unlockedStickers: state.unlockedStickers,
      learnedWords: state.learnedWords,
      wordStats: state.wordStats,
      customWords: state.customWords,
      enLearnedWords: state.enLearnedWords,
      enWordStats: state.enWordStats,
      customEnRaw: state.customEnRaw,
      replaceEnDefaults: state.replaceEnDefaults,
      zhCategory: state.zhCategory,
      zhLevel: state.zhLevel,
      enCategory: state.enCategory,
      enLevel: state.enLevel,
      activeZone: state.activeZone,
      soundEnabled: state.soundEnabled
    }));
  } catch (_) {}
}

function getAllVocabPool() {
  const builtinWords = new Set(VOCAB_BANK.map((v) => v.word));
  const customEntries = state.customWords
    .map((w) => (w || '').trim())
    .filter((w) => w.length > 0 && !builtinWords.has(w))
    .map((clean) => ({
      word: clean,
      category: 'custom',
      meaning: '家長特別挑選嘅練習字詞',
      sentence: `一齊認出呢個詞語：「＿＿」！`,
      fullSentence: `我哋學識咗「${clean}」！`,
      confusables: []
    }));
  return [...VOCAB_BANK, ...customEntries];
}

function findVocabItem(wordText) {
  const pool = getAllVocabPool();
  const exact = pool.find((item) => item.word === wordText);
  if (exact) return exact;
  const parenMatch = wordText.match(/\(([^)]+)\)/);
  if (parenMatch) {
    const inside = pool.find((item) => item.word === parenMatch[1]);
    if (inside) return inside;
  }
  return {
    word: wordText,
    meaning: '已學過嘅練習字詞',
    sentence: `一齊認出「＿＿」！`,
    fullSentence: `我認識「${wordText}」！`,
    confusables: []
  };
}

function getLearnedVocabItems() {
  const pool = getAllVocabPool();
  const byWord = new Map(pool.map((it) => [it.word, it]));
  const seen = new Set();
  const items = [];
  state.learnedWords.forEach((w) => {
    if (!w || !w.text) return;
    let match = byWord.get(w.text);
    if (!match) {
      const m = w.text.match(/\(([^)]+)\)/);
      if (m) match = byWord.get(m[1]);
    }
    if (match && !seen.has(match.word)) {
      seen.add(match.word);
      items.push(match);
    }
  });
  return items;
}

function getWeakVocabItems() {
  return getLearnedVocabItems().filter((item) => {
    const st = state.wordStats[item.word];
    return !st || !st.mastered || st.wrong > 0;
  });
}

function getAllCharsPool() {
  const chars = new Set();
  getAllVocabPool().forEach((item) => {
    for (const ch of item.word) chars.add(ch);
  });
  return Array.from(chars);
}

function recordLearnedWord(wordText, canonicalWord = null) {
  if (!state.roundWords.some((w) => w.text === wordText)) {
    state.roundWords.push({ text: wordText, isEn: false });
  }
  if (!state.learnedWords.some((w) => w.text === wordText)) {
    state.learnedWords.push({ text: wordText });
  }
  const key = canonicalWord || wordText;
  if (!state.wordStats[key]) state.wordStats[key] = { seen: 0, correct: 0, wrong: 0, mastered: false };
  state.wordStats[key].seen += 1;
}

function recordReviewOutcome(wordKey, passed) {
  if (!state.wordStats[wordKey]) state.wordStats[wordKey] = { seen: 1, correct: 0, wrong: 0, mastered: false };
  if (passed) {
    state.wordStats[wordKey].correct += 1;
    state.wordStats[wordKey].mastered = true;
  } else {
    state.wordStats[wordKey].wrong += 1;
    state.wordStats[wordKey].mastered = false;
  }
}

function getAllEnglishPool() {
  const map = new Map();
  if (!state.replaceEnDefaults || state.customEnWords.length === 0) {
    DEFAULT_EN_BANK.forEach((item) => map.set(item.word.toLowerCase(), item));
  }
  state.customEnWords.forEach((item) => {
    const existing = map.get(item.word.toLowerCase());
    if (existing) {
      map.set(item.word.toLowerCase(), { ...existing, zh: item.zh || existing.zh });
    } else {
      map.set(item.word.toLowerCase(), item);
    }
  });
  return Array.from(map.values());
}

function findEnglishItem(word) {
  const lower = word.toLowerCase();
  return getAllEnglishPool().find((it) => it.word.toLowerCase() === lower)
    || { word: lower, zh: '', sentence: '', confusables: [] };
}

function getLearnedEnglishItems() {
  const pool = getAllEnglishPool();
  const byLower = new Map(pool.map((it) => [it.word.toLowerCase(), it]));
  const seen = new Set();
  const items = [];
  state.enLearnedWords.forEach((w) => {
    if (!w || !w.word) return;
    const match = byLower.get(w.word.toLowerCase());
    if (match && !seen.has(match.word.toLowerCase())) {
      seen.add(match.word.toLowerCase());
      items.push(match);
    }
  });
  return items;
}

function getWeakEnglishItems() {
  return getLearnedEnglishItems().filter((item) => {
    const st = state.enWordStats[item.word];
    return !st || !st.mastered || st.wrong > 0;
  });
}

function recordLearnedEnglish(item) {
  if (!state.roundWords.some((w) => w.text === item.word)) {
    state.roundWords.push({ text: item.word, zh: item.zh, isEn: true });
  }
  if (!state.enLearnedWords.some((w) => w.word === item.word)) {
    state.enLearnedWords.push({ word: item.word, zh: item.zh || '' });
  }
  if (!state.enWordStats[item.word]) {
    state.enWordStats[item.word] = { seen: 0, correct: 0, wrong: 0, mastered: false };
  }
  state.enWordStats[item.word].seen += 1;
}

function recordEnReviewOutcome(wordKey, passed) {
  if (!state.enWordStats[wordKey]) state.enWordStats[wordKey] = { seen: 1, correct: 0, wrong: 0, mastered: false };
  if (passed) {
    state.enWordStats[wordKey].correct += 1;
    state.enWordStats[wordKey].mastered = true;
  } else {
    state.enWordStats[wordKey].wrong += 1;
    state.enWordStats[wordKey].mastered = false;
  }
}

function pickEnglishDistractors(targetItem, count = 3) {
  const pool = getAllEnglishPool().filter((it) => it.word.toLowerCase() !== targetItem.word.toLowerCase());
  const chosen = [];
  (targetItem.confusables || []).forEach((cw) => {
    const found = pool.find((p) => p.word.toLowerCase() === cw.toLowerCase());
    if (found && !chosen.some((x) => x.word === found.word)) chosen.push(found);
    else if (!chosen.some((x) => x.word === cw) && cw !== targetItem.word) chosen.push({ word: cw, zh: '' });
  });

  const similar = shuffle(pool).sort((a, b) => {
    const scoreA = (a.word[0] === targetItem.word[0] ? 2 : 0) + (Math.abs(a.word.length - targetItem.word.length) <= 2 ? 1 : 0);
    const scoreB = (b.word[0] === targetItem.word[0] ? 2 : 0) + (Math.abs(b.word.length - targetItem.word.length) <= 2 ? 1 : 0);
    return scoreB - scoreA;
  });

  for (const item of similar) {
    if (chosen.length >= count) break;
    if (!chosen.some((x) => x.word === item.word)) chosen.push(item);
  }

  const fallbackWords = ['cat', 'dog', 'bird', 'fish', 'rice', 'bowl'];
  for (const fw of fallbackWords) {
    if (chosen.length >= count) break;
    if (fw !== targetItem.word && !chosen.some((x) => x.word === fw)) chosen.push({ word: fw, zh: '' });
  }
  return chosen.slice(0, count);
}

function blankEnglishSentence(item) {
  if (!item.sentence) return '';
  const escaped = item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const replaced = item.sentence.replace(new RegExp(escaped, 'ig'), '______');
  return replaced === item.sentence ? '' : replaced;
}

function getActiveCat() {
  return CATS.find((c) => c.id === state.activeCat) || CATS[0];
}

function setActiveCat(catId) {
  if (!CATS.some((c) => c.id === catId)) return;
  state.activeCat = catId;
  saveProgress();
  playPopSfx();
  refreshBearAvatars();
  const modal = document.getElementById('modal-wardrobe');
  if (modal && !modal.classList.contains('hidden')) {
    const cat = getActiveCat();
    const msgEl = document.getElementById('wardrobe-bear-msg');
    if (msgEl) msgEl.textContent = `${cat.name}（${cat.role}）出場啦！揀款零食餵佢或者換套新衫啦～`;
    renderWardrobeModal();
  }
}

function renderCatSwitchers() {
  const html = CATS.map((cat) => `
    <button class="cat-pill ${cat.id === state.activeCat ? 'active' : ''}" data-cat-switch="${cat.id}" type="button" title="${cat.name}（${cat.role}）">
      <img src="${cat.img}" alt="${cat.name}" class="cat-pill-thumb" />
      <span>${cat.name}</span>
    </button>
  `).join('');

  ['cat-switcher', 'wardrobe-cat-switcher'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html;
    el.querySelectorAll('[data-cat-switch]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveCat(btn.dataset.catSwitch));
    });
  });

  const greetingLine = document.getElementById('home-greeting-line');
  if (greetingLine) greetingLine.innerHTML = getActiveCat().greeting;
}

function getCatWardrobe(catId) {
  if (!state.catWardrobe[catId]) {
    state.catWardrobe[catId] = { outfit: null, eyes: null, ear: null };
  }
  return state.catWardrobe[catId];
}

let catSvgCounter = 0;

function renderSleepEyelidsSVG(cat) {
  if (cat.id === 'cousin_sis') {
    return `
      <g class="cat25-sleep-eyes">
        <ellipse cx="52" cy="58.8" rx="10.4" ry="9.4" fill="#6a4326"/>
        <ellipse cx="88" cy="58.8" rx="10.4" ry="9.4" fill="#6a4326"/>
        <path d="M43 60.5 Q52 67 61 60.5" fill="none" stroke="#e7ca96" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M79 60.5 Q88 67 97 60.5" fill="none" stroke="#e7ca96" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M44 59 Q52 64.5 60 59" fill="none" stroke="#361f0e" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M80 59 Q88 64.5 96 59" fill="none" stroke="#361f0e" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    `;
  }
  if (cat.id === 'cousin_bro') {
    return `
      <g class="cat25-sleep-eyes">
        <ellipse cx="53.6" cy="55.4" rx="10.2" ry="9.6" fill="#ffffff"/>
        <ellipse cx="88.5" cy="55.4" rx="10.2" ry="9.6" fill="#ffffff"/>
        <path d="M43.5 52 Q47.5 45.5 53.5 46.5" fill="none" stroke="#3a3634" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M45 55.8 Q53.6 61 62 55.8" fill="none" stroke="#4a2e1b" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M80 55.8 Q88.5 61 97 55.8" fill="none" stroke="#4a2e1b" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    `;
  }
  return `
    <g class="cat25-sleep-eyes">
      <ellipse cx="51.2" cy="53.2" rx="10.8" ry="9.2" fill="#ffffff"/>
      <ellipse cx="88.8" cy="53.2" rx="10.8" ry="9.2" fill="#ffffff"/>
      <path d="M43 54 Q51.2 59.2 59.4 54" fill="none" stroke="#4a2e1b" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M80.6 54 Q88.8 59.2 97 54" fill="none" stroke="#4a2e1b" stroke-width="2.6" stroke-linecap="round"/>
    </g>
  `;
}

function renderBellyEyesSVG(cat) {
  const blush = `
    <ellipse cx="36" cy="64" rx="7" ry="4" fill="#ff9fb8" opacity="0.52"/>
    <ellipse cx="104" cy="64" rx="7" ry="4" fill="#ff9fb8" opacity="0.52"/>
  `;
  if (cat.id === 'cousin_sis') {
    return `
      <g class="cat25-belly-eyes">
        <ellipse cx="52" cy="58.8" rx="10.4" ry="9.4" fill="#6a4326"/>
        <ellipse cx="88" cy="58.8" rx="10.4" ry="9.4" fill="#6a4326"/>
        <path d="M44 61 Q52 53 60 61" fill="none" stroke="#ffd89c" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M80 61 Q88 53 96 61" fill="none" stroke="#ffd89c" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M44 60 Q52 52 60 60" fill="none" stroke="#361f0e" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M80 60 Q88 52 96 60" fill="none" stroke="#361f0e" stroke-width="2.5" stroke-linecap="round"/>
        ${blush}
      </g>
    `;
  }
  if (cat.id === 'cousin_bro') {
    return `
      <g class="cat25-belly-eyes">
        <ellipse cx="53.6" cy="55.4" rx="10.2" ry="9.6" fill="#ffffff"/>
        <ellipse cx="88.5" cy="55.4" rx="10.2" ry="9.6" fill="#ffffff"/>
        <path d="M43.5 52 Q47.5 45.5 53.5 46.5" fill="none" stroke="#3a3634" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M45 57.5 Q53.6 49.5 62 57.5" fill="none" stroke="#4a2e1b" stroke-width="2.7" stroke-linecap="round"/>
        <path d="M80 57.5 Q88.5 49.5 97 57.5" fill="none" stroke="#4a2e1b" stroke-width="2.7" stroke-linecap="round"/>
        ${blush}
      </g>
    `;
  }
  return `
    <g class="cat25-belly-eyes">
      <ellipse cx="51.2" cy="53.2" rx="10.8" ry="9.2" fill="#ffffff"/>
      <ellipse cx="88.8" cy="53.2" rx="10.8" ry="9.2" fill="#ffffff"/>
      <path d="M43 55 Q51.2 47.5 59.4 55" fill="none" stroke="#4a2e1b" stroke-width="2.7" stroke-linecap="round"/>
      <path d="M80.6 55 Q88.8 47.5 97 55" fill="none" stroke="#4a2e1b" stroke-width="2.7" stroke-linecap="round"/>
      ${blush}
    </g>
  `;
}

function renderCatTorsoSVG(cat, outfit, uid = 'base', mood = 'happy') {
  const stroke = '#4d311d';
  const sx = cat.torsoScaleX || 1;
  const isNap = mood === 'nap';
  const isBelly = mood === 'belly';
  const pawRx = cat.id === 'cousin_bro' ? 8.5 : 10.2;
  const bodyPath = isBelly
    ? 'M33 102 Q70 94 107 102 C120 112 120 131 106 138 C91 144 49 144 34 138 C20 131 20 112 33 102 Z'
    : isNap
      ? 'M37 101 Q70 95 103 101 C116 112 117 128 106 136 C96 141 83 141 70 141 C57 141 44 141 34 136 C23 128 24 112 37 101 Z'
      : 'M43 81 Q70 89 97 81 C107 95 111 113 104 128 C98 136 85 138 70 138 C55 138 42 136 36 128 C29 113 33 95 43 81 Z';
  const torsoClipId = `torsoClip_${uid}`;

  const awakeTail = cat.tailType === 'tabby'
    ? `<path d="M98 112 Q126 98 123 76" fill="none" stroke="#5c381c" stroke-width="12" stroke-linecap="round"/>
       <path d="M98 112 Q126 98 123 76" fill="none" stroke="#8e5e38" stroke-width="8" stroke-linecap="round"/>
       <path d="M98 112 Q126 98 123 76" fill="none" stroke="#eb9c4c" stroke-width="4" stroke-dasharray="4 6" stroke-linecap="round"/>`
    : cat.tailType === 'patch'
      ? `<path d="M96 112 Q122 98 119 76" fill="none" stroke="${stroke}" stroke-width="10.5" stroke-linecap="round"/>
         <path d="M96 112 Q122 98 119 76" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
         <path d="M114 94 Q121 84 119 76" fill="none" stroke="#35343a" stroke-width="7" stroke-linecap="round"/>`
      : `<path d="M98 112 Q126 98 123 76" fill="none" stroke="${stroke}" stroke-width="13" stroke-linecap="round"/>
         <path d="M98 112 Q126 98 123 76" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>`;

  const sleepTail = cat.tailType === 'tabby'
    ? `<path d="M101 132 Q122 132 121 118 Q119 109 108 116" fill="none" stroke="#5c381c" stroke-width="11" stroke-linecap="round"/>
       <path d="M101 132 Q122 132 121 118 Q119 109 108 116" fill="none" stroke="#8e5e38" stroke-width="7.2" stroke-linecap="round"/>
       <path d="M101 132 Q122 132 121 118 Q119 109 108 116" fill="none" stroke="#eb9c4c" stroke-width="3.6" stroke-dasharray="3 5" stroke-linecap="round"/>`
    : cat.tailType === 'patch'
      ? `<path d="M101 132 Q121 132 119 118 Q117 110 108 116" fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
         <path d="M101 132 Q121 132 119 118 Q117 110 108 116" fill="none" stroke="#ffffff" stroke-width="6.2" stroke-linecap="round"/>
         <path d="M119 119 Q116 111 108 116" fill="none" stroke="#35343a" stroke-width="6.5" stroke-linecap="round"/>`
      : `<path d="M101 132 Q122 132 121 118 Q119 109 108 116" fill="none" stroke="${stroke}" stroke-width="12" stroke-linecap="round"/>
         <path d="M101 132 Q122 132 121 118 Q119 109 108 116" fill="none" stroke="#ffffff" stroke-width="8.2" stroke-linecap="round"/>`;

  const tabbyBody = cat.spot === 'tabby'
    ? `<path d="M40 ${isNap || isBelly ? 110 : 94} L50 ${isNap || isBelly ? 113 : 97} M38 ${isNap || isBelly ? 121 : 106} L48 ${isNap || isBelly ? 123 : 108} M100 ${isNap || isBelly ? 110 : 94} L90 ${isNap || isBelly ? 113 : 97} M102 ${isNap || isBelly ? 121 : 106} L92 ${isNap || isBelly ? 123 : 108}" stroke="#472b15" stroke-width="2.6" stroke-linecap="round"/>`
    : '';
  const broBody = cat.spot === 'bro_patch'
    ? `<ellipse cx="90" cy="${isNap || isBelly ? 113 : 96}" rx="9" ry="7" fill="#35343a"/>`
    : '';

  const bareTorsoMarkup = `
    <path d="${bodyPath}" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="70" cy="${isBelly ? 121 : (isNap ? 123 : 112)}" rx="${isBelly ? 22 : 18}" ry="${isBelly ? 13 : (isNap ? 11 : 15)}" fill="${cat.bellyFill}"/>
    ${tabbyBody}
    ${broBody}
  `;

  const sleepWings = outfit && outfit.backSvg && (isNap || isBelly)
    ? `<g transform="translate(0, 12)">${outfit.backSvg}</g>`
    : (outfit && outfit.backSvg ? outfit.backSvg : '');

  const bellyPawsMarkup = `
    <g class="cat25-belly-paws">
      <g transform="rotate(-24 44 108)">
        <ellipse cx="44" cy="108" rx="9" ry="6" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="44" cy="107" r="2.5" fill="#ff9eb8"/>
      </g>
      <g transform="rotate(24 96 108)">
        <ellipse cx="96" cy="108" rx="9" ry="6" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="96" cy="107" r="2.5" fill="#ff9eb8"/>
      </g>
      <g transform="rotate(18 40 132)">
        <ellipse cx="40" cy="132" rx="9.5" ry="6.2" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="40" cy="131" r="2.6" fill="#ff9eb8"/>
      </g>
      <g transform="rotate(-18 100 132)">
        <ellipse cx="100" cy="132" rx="9.5" ry="6.2" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.5"/>
        <circle cx="100" cy="131" r="2.6" fill="#ff9eb8"/>
      </g>
    </g>
  `;

  const pawsMarkup = isBelly
    ? bellyPawsMarkup
    : isNap
      ? `
        <g class="cat25-sleep-paws">
          <ellipse cx="52" cy="138.5" rx="${pawRx}" ry="5" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.6"/>
          ${cat.spot === 'bro_patch' ? '<circle cx="50" cy="137.5" r="2.8" fill="#35343a"/>' : ''}
          <ellipse cx="88" cy="138.5" rx="${pawRx}" ry="5" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.6"/>
        </g>
      `
      : `
        <!-- Back Paws -->
        <g class="cat25-leg-bl">
          <ellipse cx="44" cy="134" rx="${pawRx}" ry="6.5" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.6"/>
        </g>
        <g class="cat25-leg-br">
          <ellipse cx="96" cy="134" rx="${pawRx}" ry="6.5" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.6"/>
        </g>
      `;

  const frontPawsMarkup = isNap || isBelly
    ? ''
    : `
      <!-- Front Stepping Paws -->
      <g class="cat25-leg-fl">
        <ellipse cx="53" cy="137" rx="${pawRx}" ry="6.8" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.8"/>
        ${cat.spot === 'bro_patch' ? '<circle cx="51" cy="135.5" r="3.2" fill="#35343a"/>' : ''}
      </g>
      <g class="cat25-leg-fr">
        <ellipse cx="87" cy="137" rx="${pawRx}" ry="6.8" fill="${cat.bodyFill}" stroke="${stroke}" stroke-width="2.8"/>
      </g>
    `;

  const outfitTransform = (isNap || isBelly) ? 'translate(7, 87) scale(1, 0.72)' : 'translate(7, 68)';

  return `
    <defs>
      <clipPath id="${torsoClipId}">
        <path d="${bodyPath}"/>
      </clipPath>
    </defs>
    <g transform="translate(70, 0) scale(${sx}, 1) translate(-70, 0)">
      <g class="cat25-tail">${(isNap || isBelly) ? sleepTail : awakeTail}</g>
      ${(isNap || isBelly) ? '' : pawsMarkup}
      <!-- Optional Back Outfit Details (e.g. Bee Wings) -->
      ${sleepWings}
      <!-- Snug Fitted Outfit Clipped to Torso Contour -->
      ${outfit ? `
        <g clip-path="url(#${torsoClipId})">
          <path d="${bodyPath}" fill="${cat.bodyFill}"/>
          <g transform="${outfitTransform}">${outfit.bodySvg}</g>
          ${isBelly ? `<ellipse cx="70" cy="123" rx="16" ry="9.5" fill="${cat.bellyFill}" stroke="#e2b494" stroke-width="1.3" opacity="0.95"/>` : ''}
        </g>
        <path d="${bodyPath}" fill="none" stroke="${stroke}" stroke-width="2.9" stroke-linejoin="round"/>
      ` : bareTorsoMarkup}
      ${(isNap || isBelly) ? pawsMarkup : frontPawsMarkup}
    </g>
  `;
}

function getCatChinClipPath(catId) {
  if (catId === 'captain') {
    return 'M0 0 H140 V64 L117 64 C114 83, 96 92, 70 92.5 C44 92, 26 83, 23 64 L0 64 Z';
  }
  if (catId === 'cousin_sis') {
    return 'M0 0 H140 V64 L112 64 C109 81, 93 90.5, 70 90.5 C47 90.5, 31 81, 28 64 L0 64 Z';
  }
  return 'M0 0 H140 V62 L111 62 C108 79, 92 88, 70 88 C48 88, 32 79, 29 62 L0 62 Z';
}

function render25DHeadSVG(cat, outfit, eyeAcc, earAcc, uid, mood = 'happy') {
  const hb = cat.headBox || { x: 24, y: 10, w: 92, h: 86 };
  const clipId = `chinClip_${uid}`;
  const isNap = mood === 'nap';
  const isBelly = mood === 'belly';
  const headPoseTransform = isBelly
    ? 'translate(0, 12) rotate(9, 70, 74)'
    : isNap
      ? 'translate(0, 17) rotate(-7, 70, 74)'
      : '';
  return `
    <defs>
      <clipPath id="${clipId}">
        <path d="${getCatChinClipPath(cat.id)}"/>
      </clipPath>
    </defs>
    <g class="cat25-head-group">
      <g transform="${headPoseTransform}">
        <image href="${cat.headImg}" x="${hb.x}" y="${hb.y}" width="${hb.w}" height="${hb.h}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})"/>
        ${isNap ? renderSleepEyelidsSVG(cat) : (isBelly ? renderBellyEyesSVG(cat) : '')}
        <!-- Eyewear & Ear Bow -->
        ${eyeAcc ? `<g transform="translate(25, 42)">${eyeAcc.svg.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>` : ''}
        ${earAcc ? `<g transform="translate(86, 17)">${earAcc.svg.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>` : ''}
        <!-- Outfit Hat -->
        ${outfit && outfit.hatSvg ? `<g transform="translate(15, 2)">${outfit.hatSvg}</g>` : ''}
      </g>
    </g>
  `;
}

function renderFullCatFigure(catId = state.activeCat, mood = 'happy', extra = {}) {
  const cat = CATS.find((c) => c.id === catId) || CATS[0];
  const look = getCatWardrobe(cat.id);
  const outfit = look.outfit ? CAT_OUTFITS.find((o) => o.id === look.outfit) : null;
  const eyeAcc = look.eyes ? CAT_ACCESSORIES.find((a) => a.id === look.eyes) : null;
  const earAcc = look.ear ? CAT_ACCESSORIES.find((a) => a.id === look.ear) : null;
  catSvgCounter += 1;
  const uid = `${cat.id}_${catSvgCounter}`;
  const isNap = mood === 'nap';
  const isBliss = mood === 'bliss';
  const isBelly = mood === 'belly';
  const rigJump = extra.noFloat ? '' : (mood === 'cheer' ? 'happy-jump' : '');

  return `
    <div class="cat25-wrap mood-${mood} ${rigJump}">
      <div class="cat25-shadow"></div>
      <div class="cat25-rig">
        <svg viewBox="0 0 140 154" class="cat25-svg" aria-label="${cat.name}">
          ${renderCatTorsoSVG(cat, outfit, uid, mood)}
          ${render25DHeadSVG(cat, outfit, eyeAcc, earAcc, uid, mood)}
        </svg>
      </div>
      ${isNap ? '<span class="cat25-zzz" aria-hidden="true">💤</span>' : ''}
      ${isBliss || isBelly ? '<span class="cat25-zzz" aria-hidden="true">💖</span>' : ''}
    </div>
  `;
}

function renderBearSVG(mood = 'happy') {
  return renderFullCatFigure(state.activeCat, mood);
}

function refreshBearAvatars() {
  const homeMascot = document.getElementById('home-mascot');
  if (homeMascot) homeMascot.innerHTML = renderFullCatFigure(state.activeCat, 'happy');
  const preview = document.getElementById('wardrobe-bear-preview');
  if (preview) preview.innerHTML = renderFullCatFigure(state.activeCat, 'happy');
  renderCatSwitchers();
  if (els.screenPlayroom && els.screenPlayroom.classList.contains('active')) {
    syncPlayroomActorsAppearance();
    renderPlayroomFocusDock();
  }
}

function attachCompanionStrip() {
  if (!els.gameBoard) return;
  const oldBar = els.gameBoard.querySelector('.companion-bar');
  if (oldBar) oldBar.remove();

  const cat = getActiveCat();
  const promptMsg = cat.prompts[Math.floor(Math.random() * cat.prompts.length)];
  const bar = document.createElement('div');
  bar.className = 'companion-bar';
  bar.innerHTML = `
    <img src="${cat.img}" alt="${cat.name}" class="companion-cat-thumb" id="companion-thumb" />
    <div class="companion-bubble" id="companion-bubble">
      <span class="companion-name">${cat.name}陪讀中</span>
      <span id="companion-msg">${promptMsg}</span>
    </div>
  `;
  els.gameBoard.prepend(bar);
}

function setCompanionReaction(kind) {
  const thumb = document.getElementById('companion-thumb');
  const msgEl = document.getElementById('companion-msg');
  if (!thumb || !msgEl) return;
  const cat = getActiveCat();
  const pool = kind === 'cheer' ? cat.cheers : cat.comforts;
  msgEl.textContent = pool[Math.floor(Math.random() * pool.length)];
  thumb.classList.remove('companion-cheer', 'companion-comfort');
  void thumb.offsetWidth;
  thumb.classList.add(kind === 'cheer' ? 'companion-cheer' : 'companion-comfort');
}

function awardHoney(amount = 1, anchorEl = null) {
  state.honey += amount;
  updateTopBarUI();
  const target = anchorEl || document.getElementById('honey-badge');
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const toast = document.createElement('div');
  toast.className = 'honey-float-toast';
  toast.textContent = `+${amount} 🍯`;
  toast.style.left = `${Math.max(12, rect.left + rect.width / 2 - 36)}px`;
  toast.style.top = `${Math.max(12, rect.top - 10)}px`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 1100);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const els = {
  screenHome: document.getElementById('screen-home'),
  screenPlayroom: document.getElementById('screen-playroom'),
  screenGame: document.getElementById('screen-game'),
  screenComplete: document.getElementById('screen-complete'),
  btnHome: document.getElementById('btn-home'),
  btnPlayroomNav: document.getElementById('btn-playroom'),
  starCount: document.getElementById('star-count'),
  honeyCount: document.getElementById('honey-count'),
  modalHoneyCount: document.getElementById('modal-honey-count'),
  homeLibraryNote: document.getElementById('home-library-note'),
  tabZoneZh: document.getElementById('tab-zone-zh'),
  tabZoneEn: document.getElementById('tab-zone-en'),
  zoneZh: document.getElementById('zone-zh'),
  zoneEn: document.getElementById('zone-en'),
  enToolbarInfo: document.getElementById('en-toolbar-info'),
  btnSoundToggle: document.getElementById('btn-sound-toggle'),
  soundIcon: document.getElementById('sound-icon'),
  btnStickers: document.getElementById('btn-stickers'),
  btnParent: document.getElementById('btn-parent'),
  hudModeName: document.getElementById('hud-mode-name'),
  progressDots: document.getElementById('progress-dots'),
  hudRoundText: document.getElementById('hud-round-text'),
  gameBoard: document.getElementById('game-board'),
  completeMascot: document.getElementById('complete-mascot'),
  completeTitle: document.getElementById('complete-title'),
  completeSummary: document.getElementById('complete-summary'),
  rewardSticker: document.getElementById('reward-sticker'),
  rewardStickerName: document.getElementById('reward-sticker-name'),
  reviewReportBox: document.getElementById('review-report-box'),
  learnedRecap: document.getElementById('learned-recap'),
  btnGotoPractice: document.getElementById('btn-goto-practice'),
  btnGotoQuiz: document.getElementById('btn-goto-quiz'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnRetryWeak: document.getElementById('btn-retry-weak'),
  confettiBurst: document.getElementById('confetti-burst')
};

function showScreen(name) {
  stopSpellPlayback();
  els.screenHome.classList.remove('active');
  if (els.screenPlayroom) els.screenPlayroom.classList.remove('active');
  els.screenGame.classList.remove('active');
  els.screenComplete.classList.remove('active');
  if (els.btnPlayroomNav) els.btnPlayroomNav.classList.toggle('is-active', name === 'playroom');

  if (name !== 'playroom') {
    stopPlayroomLoop();
  }

  if (name === 'home') {
    els.screenHome.classList.add('active');
    els.btnHome.classList.add('hidden');
  } else if (name === 'playroom' && els.screenPlayroom) {
    els.screenPlayroom.classList.add('active');
    els.btnHome.classList.remove('hidden');
    initPlayroomArena();
  } else if (name === 'game') {
    els.screenGame.classList.add('active');
    els.btnHome.classList.remove('hidden');
  } else if (name === 'complete') {
    els.screenComplete.classList.add('active');
    els.btnHome.classList.remove('hidden');
  }
  window.scrollTo(0, 0);
}

function setActiveZone(zone) {
  state.activeZone = zone;
  saveProgress();
  const isEn = zone === 'en';
  els.tabZoneZh.classList.toggle('active', !isEn);
  els.tabZoneEn.classList.toggle('active', isEn);
  els.tabZoneZh.setAttribute('aria-selected', String(!isEn));
  els.tabZoneEn.setAttribute('aria-selected', String(isEn));
  els.zoneZh.classList.toggle('hidden', isEn);
  els.zoneEn.classList.toggle('hidden', !isEn);
}

function updateTopBarUI() {
  els.starCount.textContent = String(state.stars);
  if (els.honeyCount) els.honeyCount.textContent = String(state.honey);
  if (els.modalHoneyCount) els.modalHoneyCount.textContent = String(state.honey);
  els.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';

  const zhTotal = getAllVocabPool().length;
  const enPool = getAllEnglishPool();
  const enLearned = getLearnedEnglishItems().length;
  if (els.homeLibraryNote) {
    els.homeLibraryNote.textContent = `🎙️ 廣東話真人配音｜中文 ${zhTotal} 組詞語・英文 ${enPool.length} 個生字`;
  }
  if (els.enToolbarInfo) {
    els.enToolbarInfo.textContent = `🔤 共 ${enPool.length} 字（已學 ${enLearned}）`;
  }
}

function renderProgressDots() {
  els.progressDots.innerHTML = '';
  const total = state.questions.length;
  const isReviewMode = state.currentMode === 'review' || state.currentMode === 'en-review';

  if (total > 12) {
    const answeredCount = isReviewMode ? state.reviewResults.filter(Boolean).length : state.qIndex;
    const passCount = isReviewMode ? state.reviewResults.filter((r) => r && r.passed).length : state.qIndex;
    const failCount = isReviewMode ? state.reviewResults.filter((r) => r && !r.passed).length : 0;
    const pct = Math.min(100, Math.round(((state.qIndex + (state.answeredCorrectly ? 1 : 0)) / total) * 100));
    els.progressDots.innerHTML = `
      <div class="exam-progress-wrap">
        <div class="exam-progress-bar">
          <div class="exam-progress-fill" style="width:${pct}%"></div>
        </div>
        <span class="exam-progress-stats">${isReviewMode ? `✅ ${passCount} · 📌 ${failCount} · 已答 ${answeredCount}/${total}` : `${pct}%`}</span>
      </div>
    `;
  } else {
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('div');
      dot.className = 'progress-dot';
      if (isReviewMode && state.reviewResults[i]) {
        if (state.reviewResults[i].passed) {
          dot.classList.add('done');
          dot.textContent = '✓';
        } else {
          dot.classList.add('wrong');
          dot.textContent = '!';
        }
      } else if (i < state.qIndex) {
        dot.classList.add('done');
        dot.textContent = '✓';
      } else if (i === state.qIndex) {
        dot.classList.add('current');
        dot.textContent = '⭐';
      }
      els.progressDots.appendChild(dot);
    }
  }
  els.hudRoundText.textContent = total > 0
    ? `${state.qIndex + 1} / ${total}`
    : '準備測驗';
}

function getCategoryLabel(catId, isEn = false) {
  if (catId === 'custom') return isEn ? '✨ Custom' : '✨ 家長自訂';
  const list = isEn ? EN_CATEGORIES : ZH_CATEGORIES;
  const found = list.find((c) => c.id === catId);
  return found ? found.label : (isEn ? '📚 General' : '📚 綜合詞彙');
}

function getLevelMeta(level, isEn = false) {
  const lv = Number(level) || 2;
  if (lv === 1) return { lv: 1, label: isEn ? '⭐ Lv.1 Easy' : '⭐ Lv.1 基礎' };
  if (lv === 3) return { lv: 3, label: isEn ? '⭐⭐⭐ Lv.3 Hard' : '⭐⭐⭐ Lv.3 挑戰' };
  return { lv: 2, label: isEn ? '⭐⭐ Lv.2 Medium' : '⭐⭐ Lv.2 進階' };
}

function renderMetaBadgesHTML(item, isEn = false) {
  if (!item) return '';
  const catLabel = getCategoryLabel(item.category || 'custom', isEn);
  return `
    <div class="meta-badges-row">
      <span class="cat-tag-pill">${catLabel}</span>
    </div>
  `;
}

function filterAndOrderByLevel(pool, category = 'all', _levelMode = 'all', limit = ROUND_SIZE) {
  let filtered = category && category !== 'all'
    ? pool.filter((it) => it.category === category)
    : [...pool];
  if (filtered.length === 0) filtered = [...pool];
  return shuffle(filtered).slice(0, Math.min(limit, filtered.length));
}

function renderHomeCurriculumFilters() {
  const zhPool = getAllVocabPool();
  const enPool = getAllEnglishPool();

  const zhCatWrap = document.getElementById('zh-category-pills');
  if (zhCatWrap) {
    const zhCats = state.customWords.length > 0
      ? [...ZH_CATEGORIES, { id: 'custom', label: '✨ 家長自訂' }]
      : ZH_CATEGORIES;
    zhCatWrap.innerHTML = `
      <label class="filter-label" for="sel-zh-cat">📂 主題：</label>
      <select id="sel-zh-cat" class="filter-select" aria-label="選擇中文詞語種類">
        ${zhCats.map((c) => {
          const cnt = c.id === 'all' ? zhPool.length : zhPool.filter((it) => it.category === c.id).length;
          return `<option value="${c.id}" ${state.zhCategory === c.id ? 'selected' : ''}>${c.label} (${cnt})</option>`;
        }).join('')}
      </select>
    `;
    document.getElementById('sel-zh-cat').addEventListener('change', (e) => {
      playPopSfx();
      state.zhCategory = e.target.value;
      saveProgress();
    });
  }

  const enCatWrap = document.getElementById('en-category-pills');
  if (enCatWrap) {
    const hasEnCustom = enPool.some((it) => !it.category);
    const enCats = hasEnCustom
      ? [...EN_CATEGORIES, { id: 'custom', label: '✨ Custom' }]
      : EN_CATEGORIES;
    enCatWrap.innerHTML = `
      <label class="filter-label" for="sel-en-cat">📂 Topic：</label>
      <select id="sel-en-cat" class="filter-select is-en" aria-label="Select English topic category">
        ${enCats.map((c) => {
          const cnt = c.id === 'all'
            ? enPool.length
            : enPool.filter((it) => (it.category || 'custom') === c.id).length;
          return `<option value="${c.id}" ${state.enCategory === c.id ? 'selected' : ''}>${c.label} (${cnt})</option>`;
        }).join('')}
      </select>
    `;
    document.getElementById('sel-en-cat').addEventListener('change', (e) => {
      playPopSfx();
      state.enCategory = e.target.value;
      saveProgress();
    });
  }
}

function buildZhLearnQuestions(topic) {
  const pool = getAllVocabPool();
  const learnedSet = new Set(getLearnedVocabItems().map((x) => x.word));
  let filtered = pool;
  if (topic === 'unlearned') {
    const catPool = state.zhCategory !== 'all' ? pool.filter((it) => it.category === state.zhCategory) : pool;
    const unlearned = catPool.filter((it) => !learnedSet.has(it.word));
    if (unlearned.length >= LESSON_SIZE) {
      filtered = unlearned;
    } else if (unlearned.length > 0 && catPool.length > unlearned.length) {
      const rest = catPool.filter((it) => learnedSet.has(it.word));
      return [
        ...filterAndOrderByLevel(unlearned, 'all', state.zhLevel, unlearned.length),
        ...filterAndOrderByLevel(rest, 'all', state.zhLevel, LESSON_SIZE - unlearned.length)
      ];
    } else {
      filtered = catPool;
    }
    return filterAndOrderByLevel(filtered, 'all', state.zhLevel, LESSON_SIZE);
  }
  const chosenCat = topic && topic !== 'all' ? topic : state.zhCategory;
  return filterAndOrderByLevel(pool, chosenCat, state.zhLevel, LESSON_SIZE);
}

function buildEnLearnQuestions(topic) {
  const pool = getAllEnglishPool();
  const learnedSet = new Set(getLearnedEnglishItems().map((x) => x.word));
  if (topic === 'unlearned') {
    const catPool = state.enCategory !== 'all'
      ? pool.filter((it) => (it.category || 'custom') === state.enCategory)
      : pool;
    const unlearned = catPool.filter((it) => !learnedSet.has(it.word));
    if (unlearned.length >= LESSON_SIZE) {
      return filterAndOrderByLevel(unlearned, 'all', state.enLevel, LESSON_SIZE);
    }
    if (unlearned.length > 0 && catPool.length > unlearned.length) {
      const rest = catPool.filter((it) => learnedSet.has(it.word));
      return [
        ...filterAndOrderByLevel(unlearned, 'all', state.enLevel, unlearned.length),
        ...filterAndOrderByLevel(rest, 'all', state.enLevel, LESSON_SIZE - unlearned.length)
      ];
    }
    return filterAndOrderByLevel(catPool, 'all', state.enLevel, LESSON_SIZE);
  }
  const chosenCat = topic && topic !== 'all' ? topic : state.enCategory;
  return filterAndOrderByLevel(
    pool.map((it) => ({ ...it, category: it.category || 'custom' })),
    chosenCat,
    state.enLevel,
    LESSON_SIZE
  );
}

function buildZhPracticeQuestions(customItems = null) {
  if (customItems && customItems.length > 0) {
    const types = ['zh-picture', 'builder', 'vocab'];
    return shuffle(customItems).slice(0, Math.min(ROUND_SIZE, customItems.length)).map((item, idx) => {
      let pType = types[idx % types.length];
      if (pType === 'builder') {
        const len = Array.from(item.word).length;
        if (len < 2 || len > 3) pType = idx % 2 === 0 ? 'zh-picture' : 'vocab';
      }
      return { ...item, _practiceType: pType };
    });
  }

  const allPool = getAllVocabPool();
  const includeRadical = state.zhCategory === 'all';
  const radCount = includeRadical ? Math.min(3, RADICAL_QUESTIONS.length) : 0;
  const vocabTarget = ROUND_SIZE - radCount;
  const vocabPicked = filterAndOrderByLevel(allPool, state.zhCategory, state.zhLevel, vocabTarget);
  const vocabTypes = ['zh-picture', 'builder', 'vocab'];
  const taggedVocab = vocabPicked.map((item, idx) => {
    let pType = vocabTypes[idx % vocabTypes.length];
    if (pType === 'builder') {
      const len = Array.from(item.word).length;
      if (len < 2 || len > 3) pType = idx % 2 === 0 ? 'zh-picture' : 'vocab';
    }
    return { ...item, _practiceType: pType };
  });

  if (!includeRadical) return taggedVocab;

  const radPicked = shuffle(RADICAL_QUESTIONS).slice(0, radCount).map((r) => ({ ...r, _practiceType: 'radical' }));
  const combined = [];
  for (let i = 0; i < Math.max(taggedVocab.length, radPicked.length * 3); i++) {
    if (i < taggedVocab.length) combined.push(taggedVocab[i]);
    if (i % 3 === 2 && radPicked.length > 0) combined.push(radPicked.shift());
  }
  while (radPicked.length > 0) combined.push(radPicked.shift());
  return combined.slice(0, ROUND_SIZE);
}

function buildEnPracticeQuestions(customItems = null) {
  const pool = (customItems || getAllEnglishPool()).map((it) => ({ ...it, category: it.category || 'custom' }));
  const picked = customItems
    ? shuffle(pool).slice(0, Math.min(ROUND_SIZE, pool.length))
    : filterAndOrderByLevel(pool, state.enCategory, state.enLevel, ROUND_SIZE);
  const enTypes = ['en-picture', 'en-listen', 'en-spell', 'en-translate'];
  return picked.map((item, idx) => {
    let pType = enTypes[idx % enTypes.length];
    if (pType === 'en-spell') {
      const cleanLen = item.word.replace(/\s+/g, '').length;
      if (cleanLen < 2 || cleanLen > 14) pType = 'en-picture';
    }
    return { ...item, _practiceType: pType };
  });
}

function startMode(mode, customItems = null) {
  stopSpellPlayback();
  playedWelcomeOnce = true;
  unlockAudioForSafari();
  playPopSfx();

  state.currentMode = mode;
  state.qIndex = 0;
  state.roundWords = [];
  state.reviewResults = [];
  state.roundStartedAt = Date.now();
  if (els.gameBoard) els.gameBoard.dataset.theme = mode || '';

  if (mode === 'review') {
    els.hudModeName.textContent = '📝 中文溫故知新小測驗';
    state.questions = [];
    showScreen('game');
    renderReviewSetup();
    return;
  }

  if (mode === 'en-review') {
    els.hudModeName.textContent = '📝 英文溫故知新小測驗';
    state.questions = [];
    showScreen('game');
    renderEnReviewSetup();
    return;
  }

  if (mode === 'learn') {
    els.hudModeName.textContent = '📖 中文識字學堂';
    state.sessionLearnedZh = [];
    state.questions = customItems || buildZhLearnQuestions(state.learnTopic);
  } else if (mode === 'zh-practice') {
    els.hudModeName.textContent = '🎮 中文綜合闖關練習';
    state.questions = buildZhPracticeQuestions(customItems);
  } else if (mode === 'en-practice') {
    els.hudModeName.textContent = '🎮 英文綜合闖關練習';
    state.questions = buildEnPracticeQuestions(customItems);
  } else if (mode === 'write') {
    els.hudModeName.textContent = '✍️ 筆順學寫字專區';
    state.questions = customItems || [...WRITE_CHAR_BANK];
  } else if (mode === 'en-learn') {
    els.hudModeName.textContent = '📖 英文生字學堂';
    state.sessionLearnedEn = [];
    state.questions = customItems || buildEnLearnQuestions(state.enLearnTopic);
  } else if (mode === 'zh-picture') {
    els.hudModeName.textContent = '🖼️ 看圖聽音識詞';
    const base = customItems || getAllVocabPool();
    state.questions = customItems
      ? shuffle(base).slice(0, Math.min(ROUND_SIZE, base.length))
      : filterAndOrderByLevel(base, state.zhCategory, state.zhLevel, ROUND_SIZE);
  } else if (mode === 'builder') {
    els.hudModeName.textContent = '🧩 詞語拼拼樂';
    const base = customItems || getAllVocabPool();
    const multiCharPool = base.filter((w) => {
      const len = Array.from(w.word).length;
      return len >= 2 && len <= 3;
    });
    const fallbackMulti = getAllVocabPool().filter((w) => {
      const len = Array.from(w.word).length;
      return len >= 2 && len <= 3;
    });
    const source = multiCharPool.length > 0 ? multiCharPool : fallbackMulti;
    state.questions = customItems
      ? source.slice(0, ROUND_SIZE)
      : filterAndOrderByLevel(source, state.zhCategory, state.zhLevel, ROUND_SIZE);
  } else if (mode === 'vocab') {
    els.hudModeName.textContent = '🔎 看意辨詞大挑戰';
    const base = customItems || getAllVocabPool();
    state.questions = customItems
      ? shuffle(base).slice(0, Math.min(ROUND_SIZE, base.length))
      : filterAndOrderByLevel(base, state.zhCategory, state.zhLevel, ROUND_SIZE);
  } else if (mode === 'radical') {
    els.hudModeName.textContent = '🚂 部首小火車';
    state.questions = shuffle(RADICAL_QUESTIONS).slice(0, Math.min(ROUND_SIZE, RADICAL_QUESTIONS.length));
  } else if (mode === 'en-picture') {
    els.hudModeName.textContent = '🖼️ 聽音看圖配對';
    const base = (customItems || getAllEnglishPool()).map((it) => ({ ...it, category: it.category || 'custom' }));
    state.questions = customItems
      ? shuffle(base).slice(0, Math.min(ROUND_SIZE, base.length))
      : filterAndOrderByLevel(base, state.enCategory, state.enLevel, ROUND_SIZE);
  } else if (mode === 'en-listen') {
    els.hudModeName.textContent = '🔎 詞義與例句認字';
    const base = (customItems || getAllEnglishPool()).map((it) => ({ ...it, category: it.category || 'custom' }));
    state.questions = customItems
      ? shuffle(base).slice(0, Math.min(ROUND_SIZE, base.length))
      : filterAndOrderByLevel(base, state.enCategory, state.enLevel, ROUND_SIZE);
  } else if (mode === 'en-spell') {
    els.hudModeName.textContent = '🔤 字母串字拼拼樂';
    const base = (customItems || getAllEnglishPool()).map((it) => ({ ...it, category: it.category || 'custom' }));
    const enPool = base.filter((w) => w.word.replace(/\s+/g, '').length >= 2 && w.word.replace(/\s+/g, '').length <= 14);
    state.questions = customItems
      ? shuffle(enPool).slice(0, Math.min(ROUND_SIZE, enPool.length))
      : filterAndOrderByLevel(enPool, state.enCategory, state.enLevel, ROUND_SIZE);
  } else if (mode === 'en-translate') {
    els.hudModeName.textContent = '🔄 中英互譯配對';
    const base = (customItems || getAllEnglishPool()).map((it) => ({ ...it, category: it.category || 'custom' }));
    state.questions = customItems
      ? shuffle(base).slice(0, Math.min(ROUND_SIZE, base.length))
      : filterAndOrderByLevel(base, state.enCategory, state.enLevel, ROUND_SIZE);
  }

  prefetchRoundAudio();
  showScreen('game');
  renderCurrentQuestion();
}

function renderCurrentQuestion() {
  stopSpellPlayback();
  state.answeredCorrectly = false;
  prefetchRoundAudio(state.qIndex, 4);
  renderProgressDots();
  if (els.gameBoard) els.gameBoard.dataset.theme = state.currentMode || '';

  if (state.currentMode === 'learn') {
    renderZhLearnStep();
  } else if (state.currentMode === 'zh-practice') {
    const q = state.questions[state.qIndex];
    const subLabels = {
      'zh-picture': '🖼️ 中文闖關 · 看圖聽音識詞',
      builder: '🧩 中文闖關 · 詞語拼拼樂',
      vocab: '🔎 中文闖關 · 看意辨詞',
      radical: '🚂 中文闖關 · 部首小火車'
    };
    els.hudModeName.textContent = subLabels[q._practiceType] || '🎮 中文綜合闖關練習';
    if (q._practiceType === 'radical') renderRadicalQuestion();
    else if (q._practiceType === 'builder') renderBuilderQuestion(false);
    else if (q._practiceType === 'zh-picture') renderZhPictureQuestion(false);
    else renderVocabQuestion(false);
  } else if (state.currentMode === 'en-practice') {
    const q = state.questions[state.qIndex];
    const subLabels = {
      'en-picture': '🖼️ 英文闖關 · 聽音看圖配對',
      'en-listen': '🔎 英文闖關 · 詞義例句認字',
      'en-spell': '🔤 英文闖關 · 字母串字拼拼樂',
      'en-translate': '🔄 英文闖關 · 圖文互譯配對'
    };
    els.hudModeName.textContent = subLabels[q._practiceType] || '🎮 英文綜合闖關練習';
    if (q._practiceType === 'en-spell') renderEnSpellQuestion(false);
    else if (q._practiceType === 'en-translate') renderEnTranslateQuestion(false);
    else if (q._practiceType === 'en-picture') renderEnPictureQuestion(false);
    else renderEnListenQuestion(false);
  } else if (state.currentMode === 'write') {
    renderZhWriteStep();
  } else if (state.currentMode === 'zh-picture') {
    renderZhPictureQuestion(false);
  } else if (state.currentMode === 'en-learn') {
    renderEnLearnStep();
  } else if (state.currentMode === 'builder') {
    renderBuilderQuestion(false);
  } else if (state.currentMode === 'vocab') {
    renderVocabQuestion(false);
  } else if (state.currentMode === 'radical') {
    renderRadicalQuestion();
  } else if (state.currentMode === 'review') {
    const q = state.questions[state.qIndex];
    if (q._quizType === 'builder') renderBuilderQuestion(true);
    else if (q._quizType === 'zh-picture') renderZhPictureQuestion(true);
    else renderVocabQuestion(true);
  } else if (state.currentMode === 'en-picture') {
    renderEnPictureQuestion(false);
  } else if (state.currentMode === 'en-listen') {
    renderEnListenQuestion(false);
  } else if (state.currentMode === 'en-spell') {
    renderEnSpellQuestion(false);
  } else if (state.currentMode === 'en-translate') {
    renderEnTranslateQuestion(false);
  } else if (state.currentMode === 'en-review') {
    const q = state.questions[state.qIndex];
    if (q._quizType === 'en-spell') renderEnSpellQuestion(true);
    else if (q._quizType === 'en-translate') renderEnTranslateQuestion(true);
    else if (q._quizType === 'en-picture') renderEnPictureQuestion(true);
    else renderEnListenQuestion(true);
  }

  attachCompanionStrip();
}

// =========================================================
// STEP 1: 📖 中文識字學堂（純教學關卡：筆順次序＋解釋＋例句）
// =========================================================
function renderZhLearnStep() {
  const q = state.questions[state.qIndex];
  const chars = Array.from(q.word);

  els.gameBoard.innerHTML = `
    <div class="teach-shell">
      <div class="teach-topic-bar" aria-label="選擇教學主題">
        <button class="teach-topic-pill ${state.learnTopic === 'unlearned' ? 'active' : ''}" data-topic="unlearned">🌱 優先學未學新詞</button>
        ${ZH_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `
          <button class="teach-topic-pill ${state.learnTopic === c.id ? 'active' : ''}" data-topic="${c.id}">${c.label}</button>
        `).join('')}
        <button class="teach-topic-pill ${state.learnTopic === 'all' ? 'active' : ''}" data-topic="all">📚 全部詞語</button>
      </div>

      <div class="teach-card single-col">
        <div class="teach-info-panel">
          ${renderMetaBadgesHTML(q, false)}
          <div class="teach-word-header">
            <div class="teach-head-with-pic">
              ${renderWordPictureHTML(q.word, false, 'lg')}
              <h2 class="teach-big-word">${q.word}</h2>
            </div>
            ${(() => {
              const ta = getZhTeachAudio(q.word);
              return ta ? `
                <div class="teach-voice-row">
                  <button class="voice-chip-btn" id="btn-teach-cantonese">🗣️ 粵語讀音</button>
                  <button class="voice-chip-btn mandarin" id="btn-teach-mandarin">🗣️ 國語讀音</button>
                </div>
              ` : '';
            })()}
          </div>

          <div class="en-letters-strip">
            ${chars.map((ch) => `<span class="en-letter-pill">${ch}</span>`).join('')}
          </div>

          <div class="teach-detail-box">
            <span class="teach-detail-label">💡 詞語解釋</span>
            <div class="teach-sentence-row">
              <p class="teach-detail-text">${q.meaning}</p>
              ${getZhTeachAudio(q.word) ? '<button class="mini-speak-btn" id="btn-teach-meaning" type="button">🔊 聽解釋</button>' : ''}
            </div>
          </div>

          <div class="teach-detail-box">
            <span class="teach-detail-label">📝 生活例句</span>
            <div class="teach-sentence-row">
              <p class="teach-detail-text">${q.fullSentence}</p>
              ${getZhTeachAudio(q.word) ? '<button class="mini-speak-btn" id="btn-teach-sentence">🔊 聽例句</button>' : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="teach-nav-row">
        ${state.qIndex > 0 ? '<button class="pill-btn" id="btn-teach-prev">⬅️ 上一個字</button>' : ''}
        <button class="next-btn" id="btn-teach-next">
          ${state.qIndex >= state.questions.length - 1 ? '✅ 學完呢課！去下一關 ➡️' : '✅ 我學識咗！下一個 ➡️'}
        </button>
      </div>
    </div>
  `;

  recordLearnedWord(q.word, q.word);
  if (!state.sessionLearnedZh.some((it) => it.word === q.word)) {
    state.sessionLearnedZh.push(q);
  }
  saveProgress();

  const zhTeachAudio = getZhTeachAudio(q.word);
  if (zhTeachAudio) {
    prefetchAudioSrc(zhTeachAudio.hk);
    prefetchAudioSrc(zhTeachAudio.tw);
    prefetchAudioSrc(zhTeachAudio.mean);
    prefetchAudioSrc(zhTeachAudio.sent);
    playAudioSrc(zhTeachAudio.hk, zhTeachAudio.mean, 320);
  }

  const hkBtn = document.getElementById('btn-teach-cantonese');
  if (hkBtn && zhTeachAudio) {
    hkBtn.addEventListener('click', () => playAudioSrc(zhTeachAudio.hk));
  }
  const twBtn = document.getElementById('btn-teach-mandarin');
  if (twBtn && zhTeachAudio) {
    twBtn.addEventListener('click', () => playAudioSrc(zhTeachAudio.tw));
  }
  const meanBtn = document.getElementById('btn-teach-meaning');
  if (meanBtn && zhTeachAudio) {
    meanBtn.addEventListener('click', () => playAudioSrc(zhTeachAudio.mean));
  }
  const sentBtn = document.getElementById('btn-teach-sentence');
  if (sentBtn && zhTeachAudio) {
    sentBtn.addEventListener('click', () => playAudioSrc(zhTeachAudio.sent));
  }

  document.querySelectorAll('.teach-topic-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.learnTopic = pill.dataset.topic;
      startMode('learn');
    });
  });

  const prevBtn = document.getElementById('btn-teach-prev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      playPopSfx();
      state.qIndex -= 1;
      renderCurrentQuestion();
    });
  }

  document.getElementById('btn-teach-next').addEventListener('click', () => {
    playPopSfx();
    state.stars += 1;
    saveProgress();
    updateTopBarUI();
    if (state.qIndex >= state.questions.length - 1) finishRound();
    else {
      state.qIndex += 1;
      renderCurrentQuestion();
    }
  });
}

// =========================================================
// STEP 1B: ✍️ 筆順學寫字專區 (吹 吃 唱 姐 妹 好 你 們)
// =========================================================
function renderZhWriteStep() {
  const q = state.questions[state.qIndex] || WRITE_CHAR_BANK[0];
  let writerInstance = null;
  let charStrokesData = null;
  let stepCursor = 0;

  const wa = getZhWriteAudio(q.char);

  els.gameBoard.innerHTML = `
    <div class="teach-shell">
      <div class="write-char-strip" id="write-char-strip" aria-label="揀選學寫生字">
        ${WRITE_CHAR_BANK.map((item, idx) => `
          <button type="button" class="write-char-chip ${item.char === q.char ? 'active' : ''}" data-write-idx="${idx}">
            <span>${item.char}</span>
            <small>${item.radicalName}</small>
          </button>
        `).join('')}
      </div>

      <div class="teach-card">
        <div class="teach-stroke-panel">
          <div class="tianzi-wrap" id="tianzi-wrap">
            <div class="tianzi-grid-bg"></div>
            <div id="tianzi-canvas"></div>
          </div>

          <div class="stroke-meta-line" id="stroke-meta-line">載入「${q.char}」筆順次序中...</div>

          <div class="stroke-controls">
            <button class="stroke-ctrl-btn" id="btn-write-play">▶️ 播放筆順</button>
            <button class="stroke-ctrl-btn" id="btn-write-step">⏭️ 逐筆睇</button>
            <button class="stroke-ctrl-btn" id="btn-write-quiz">✍️ 跟住寫</button>
          </div>
        </div>

        <div class="teach-info-panel">
          <div class="meta-badges-row">
            <span class="cat-tag-pill">✍️ ${q.radicalName} (${q.radical})</span>
            <span class="level-tag-pill lv-${q.level}">${getLevelMeta(q.level, false).label}</span>
          </div>

          <div class="teach-word-header">
            <h2 class="teach-big-word">${q.char}</h2>
            ${wa ? `
              <div class="teach-voice-row">
                <button class="voice-chip-btn" id="btn-write-hk" type="button">🗣️ 粵語讀音</button>
                <button class="voice-chip-btn mandarin" id="btn-write-tw" type="button">🗣️ 國語讀音</button>
              </div>
            ` : ''}
          </div>

          <div class="teach-detail-box">
            <span class="teach-detail-label">✨ 常見詞語配搭</span>
            <p class="teach-detail-text">${q.relatedWord} — ${q.meaning}</p>
          </div>

          <div class="teach-detail-box">
            <span class="teach-detail-label">📝 生活例句</span>
            <div class="teach-sentence-row">
              <p class="teach-detail-text">${q.sentence}</p>
              ${wa ? '<button class="mini-speak-btn" id="btn-write-sent" type="button">🔊 聽例句</button>' : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="teach-nav-row">
        ${state.qIndex > 0 ? '<button class="pill-btn" id="btn-write-prev">⬅️ 上一個字</button>' : ''}
        <button class="next-btn" id="btn-write-next">
          ${state.qIndex >= state.questions.length - 1 ? '✅ 寫晒 8 個字啦！完成 🎉' : '✅ 寫好咗！下一個字 ➡️'}
        </button>
      </div>
    </div>
  `;

  recordLearnedWord(q.char, q.char);
  saveProgress();

  if (wa) {
    prefetchAudioSrc(wa.hk);
    prefetchAudioSrc(wa.tw);
    prefetchAudioSrc(wa.sent);
    playAudioSrc(wa.hk);
  }

  const hkBtn = document.getElementById('btn-write-hk');
  if (hkBtn && wa) hkBtn.addEventListener('click', () => playAudioSrc(wa.hk));
  const twBtn = document.getElementById('btn-write-tw');
  if (twBtn && wa) twBtn.addEventListener('click', () => playAudioSrc(wa.tw));
  const sentBtn = document.getElementById('btn-write-sent');
  if (sentBtn && wa) sentBtn.addEventListener('click', () => playAudioSrc(wa.sent));

  document.querySelectorAll('#write-char-strip [data-write-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPopSfx();
      state.qIndex = Number(btn.dataset.writeIdx) || 0;
      renderCurrentQuestion();
    });
  });

  (async () => {
    const canvasEl = document.getElementById('tianzi-canvas');
    const metaEl = document.getElementById('stroke-meta-line');
    if (!canvasEl || !metaEl) return;
    const HW = await loadHanziWriter();
    if (!document.getElementById('tianzi-canvas')) return;
    if (!HW) {
      canvasEl.innerHTML = `<span class="tianzi-fallback-char">${q.char}</span>`;
      metaEl.textContent = `「${q.char}」標準筆順原則：先橫後豎、先上後下、先左後右`;
      return;
    }
    try {
      writerInstance = HW.create('tianzi-canvas', q.char, {
        width: 174,
        height: 174,
        padding: 10,
        showOutline: true,
        strokeColor: '#db3b7d',
        radicalColor: '#2563eb',
        outlineColor: '#e5ddd2',
        drawingColor: '#1d4ed8',
        drawingWidth: 18,
        strokeAnimationSpeed: 1.05,
        delayBetweenStrokes: 260,
        onLoadCharDataSuccess: (data) => {
          charStrokesData = data;
          const m = document.getElementById('stroke-meta-line');
          if (m) m.textContent = `「${q.char}」共 ${data.strokes.length} 畫（跟住筆畫順番寫）`;
          if (writerInstance) writerInstance.animateCharacter();
        },
        onLoadCharDataError: () => {
          canvasEl.innerHTML = `<span class="tianzi-fallback-char">${q.char}</span>`;
          const m = document.getElementById('stroke-meta-line');
          if (m) m.textContent = `「${q.char}」字範`;
        }
      });
    } catch (_) {
      canvasEl.innerHTML = `<span class="tianzi-fallback-char">${q.char}</span>`;
      metaEl.textContent = `「${q.char}」標準筆順字範`;
    }
  })();

  document.getElementById('btn-write-play').addEventListener('click', () => {
    playPopSfx();
    document.getElementById('btn-write-quiz').classList.remove('active-mode');
    if (writerInstance && charStrokesData) {
      writerInstance.cancelQuiz();
      writerInstance.showOutline();
      writerInstance.animateCharacter();
      document.getElementById('stroke-meta-line').textContent = `正在播放「${q.char}」全部 ${charStrokesData.strokes.length} 畫筆順`;
    }
  });

  document.getElementById('btn-write-step').addEventListener('click', () => {
    playPopSfx();
    document.getElementById('btn-write-quiz').classList.remove('active-mode');
    if (writerInstance && charStrokesData) {
      writerInstance.cancelQuiz();
      const total = charStrokesData.strokes.length;
      if (stepCursor === 0 || stepCursor >= total) {
        writerInstance.hideCharacter();
        stepCursor = 0;
      }
      writerInstance.animateStroke(stepCursor);
      stepCursor += 1;
      document.getElementById('stroke-meta-line').textContent = `「${q.char}」第 ${stepCursor} / ${total} 筆`;
    }
  });

  document.getElementById('btn-write-quiz').addEventListener('click', (e) => {
    playPopSfx();
    if (!writerInstance || !charStrokesData) return;
    e.currentTarget.classList.add('active-mode');
    document.getElementById('stroke-meta-line').textContent = `✍️ 請喺格入面按筆順寫「${q.char}」！`;
    writerInstance.quiz({
      onCorrectStroke: (data) => {
        playPopSfx();
        const el = document.getElementById('stroke-meta-line');
        if (el) el.textContent = `👍 寫啱第 ${data.strokeNum + 1} 筆！仲有 ${data.strokesRemaining} 筆`;
      },
      onMistake: () => {
        playVoiceCue('wrong');
        const el = document.getElementById('stroke-meta-line');
        if (el) el.textContent = `💡 留意閃動提示方向，跟住筆順再畫一筆！`;
      },
      onComplete: () => {
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, document.getElementById('tianzi-wrap'));
        saveProgress();
        updateTopBarUI();
        const el = document.getElementById('stroke-meta-line');
        if (el) el.textContent = `🌟 好犀利！成功寫晒「${q.char}」字 (+1 🍯)！`;
      }
    });
  });

  const prevBtn = document.getElementById('btn-write-prev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      playPopSfx();
      state.qIndex -= 1;
      renderCurrentQuestion();
    });
  }

  document.getElementById('btn-write-next').addEventListener('click', () => {
    playPopSfx();
    state.stars += 1;
    saveProgress();
    updateTopBarUI();
    if (state.qIndex >= state.questions.length - 1) finishRound();
    else {
      state.qIndex += 1;
      renderCurrentQuestion();
    }
  });
}

// =========================================================
// STEP 1 (EN): 📖 英文生字學堂（純教學關卡）
// =========================================================
function renderEnLearnStep() {
  const q = state.questions[state.qIndex];
  const letters = Array.from(q.word);

  els.gameBoard.innerHTML = `
    <div class="teach-shell">
      <div class="teach-topic-bar">
        <button class="teach-topic-pill ${state.enLearnTopic === 'unlearned' ? 'active' : ''}" data-en-topic="unlearned">🌱 優先學未學生字</button>
        ${EN_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `
          <button class="teach-topic-pill ${state.enLearnTopic === c.id ? 'active' : ''}" data-en-topic="${c.id}">${c.label}</button>
        `).join('')}
        <button class="teach-topic-pill ${state.enLearnTopic === 'all' ? 'active' : ''}" data-en-topic="all">📚 All Words</button>
      </div>

      <div class="teach-card single-col">
        <div class="teach-info-panel">
          ${renderMetaBadgesHTML(q, true)}
          <div class="teach-word-header">
            <div class="teach-head-with-pic">
              ${renderWordPictureHTML(q.word, true, 'lg')}
              <h2 class="teach-big-word is-en">${q.word}</h2>
            </div>
            <div class="teach-voice-row">
              ${getEnTeachAudio(q.word) ? '<button class="voice-chip-btn" id="btn-teach-en-word" type="button">🔊 英文讀音</button>' : ''}
              <button class="voice-chip-btn" id="btn-teach-en-spell-steps" type="button">🔤 逐個字母拼讀</button>
              ${getEnTeachAudio(q.word) && q.zh ? '<button class="voice-chip-btn mandarin" id="btn-teach-en-zh-top" type="button">🗣️ 中文讀音</button>' : ''}
            </div>
          </div>

          <div class="en-letters-strip">
            ${letters.map((ch, idx) => ch === ' '
              ? '<span style="width:12px;"></span>'
              : `<button type="button" class="en-letter-pill is-clickable" data-letter-idx="${idx}" data-letter="${ch}" aria-label="Letter ${ch}">${ch}</button>`
            ).join('')}
          </div>

          ${q.zh ? `
            <div class="teach-detail-box">
              <span class="teach-detail-label">💡 中文解釋</span>
              <div class="teach-sentence-row">
                <p class="teach-detail-text">${q.zh}</p>
                ${getEnTeachAudio(q.word) ? '<button class="mini-speak-btn" id="btn-teach-en-zh" type="button">🔊 聽中文解釋</button>' : ''}
              </div>
            </div>
          ` : ''}

          ${q.sentence ? `
            <div class="teach-detail-box">
              <span class="teach-detail-label">📝 Example Sentence</span>
              <div class="teach-sentence-row">
                <p class="teach-detail-text">${q.sentence}</p>
                ${getEnTeachAudio(q.word) ? '<button class="mini-speak-btn" id="btn-teach-en-sent">🔊 Listen</button>' : ''}
              </div>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="teach-nav-row">
        ${state.qIndex > 0 ? '<button class="pill-btn" id="btn-teach-prev">⬅️ 上一個</button>' : ''}
        <button class="next-btn" id="btn-teach-next">
          ${state.qIndex >= state.questions.length - 1 ? '✅ 學完呢課！去做練習 ➡️' : '✅ I got it! Next ➡️'}
        </button>
      </div>
    </div>
  `;

  recordLearnedEnglish(q);
  if (!state.sessionLearnedEn.some((it) => it.word === q.word)) {
    state.sessionLearnedEn.push(q);
  }
  saveProgress();

  const enTeachAudio = getEnTeachAudio(q.word);
  letters.forEach((ch) => {
    const ls = getEnLetterAudio(ch);
    if (ls) prefetchAudioSrc(ls);
  });
  if (enTeachAudio) {
    prefetchAudioSrc(enTeachAudio.word);
    prefetchAudioSrc(enTeachAudio.zh);
    prefetchAudioSrc(enTeachAudio.sent);
    playAudioSrc(enTeachAudio.word, q.zh ? enTeachAudio.zh : null, 280);
  }
  const enWordBtn = document.getElementById('btn-teach-en-word');
  if (enWordBtn && enTeachAudio) {
    enWordBtn.addEventListener('click', () => {
      stopSpellPlayback();
      playAudioSrc(enTeachAudio.word);
    });
  }
  const enSpellStepsBtn = document.getElementById('btn-teach-en-spell-steps');
  const letterPillBtns = Array.from(document.querySelectorAll('.en-letter-pill.is-clickable'));
  letterPillBtns.forEach((pillBtn) => {
    pillBtn.addEventListener('click', () => {
      stopSpellPlayback();
      pillBtn.classList.add('is-active-letter');
      const ls = getEnLetterAudio(pillBtn.dataset.letter);
      if (ls) playAudioSrc(ls);
      else playPopSfx();
      spellPlaybackTimers.push(setTimeout(() => pillBtn.classList.remove('is-active-letter'), 520));
    });
  });
  if (enSpellStepsBtn) {
    enSpellStepsBtn.addEventListener('click', () => {
      stopSpellPlayback();
      const stepDelay = 520;
      letterPillBtns.forEach((pillBtn, i) => {
        spellPlaybackTimers.push(setTimeout(() => {
          letterPillBtns.forEach((b) => b.classList.remove('is-active-letter'));
          pillBtn.classList.add('is-active-letter');
          const ls = getEnLetterAudio(pillBtn.dataset.letter);
          if (ls) playAudioSrc(ls);
          else playPopSfx();
        }, i * stepDelay));
      });
      spellPlaybackTimers.push(setTimeout(() => {
        letterPillBtns.forEach((b) => b.classList.remove('is-active-letter'));
        if (enTeachAudio) playAudioSrc(enTeachAudio.word);
      }, letterPillBtns.length * stepDelay + 260));
    });
  }
  const enZhTopBtn = document.getElementById('btn-teach-en-zh-top');
  if (enZhTopBtn && enTeachAudio) {
    enZhTopBtn.addEventListener('click', () => playAudioSrc(enTeachAudio.zh));
  }
  const enZhBtn = document.getElementById('btn-teach-en-zh');
  if (enZhBtn && enTeachAudio) {
    enZhBtn.addEventListener('click', () => playAudioSrc(enTeachAudio.zh));
  }
  const enSentBtn = document.getElementById('btn-teach-en-sent');
  if (enSentBtn && enTeachAudio) {
    enSentBtn.addEventListener('click', () => playAudioSrc(enTeachAudio.sent));
  }

  document.querySelectorAll('[data-en-topic]').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.enLearnTopic = pill.dataset.enTopic;
      startMode('en-learn');
    });
  });

  const prevBtn = document.getElementById('btn-teach-prev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      playPopSfx();
      state.qIndex -= 1;
      renderCurrentQuestion();
    });
  }

  document.getElementById('btn-teach-next').addEventListener('click', () => {
    playPopSfx();
    state.stars += 1;
    saveProgress();
    updateTopBarUI();
    if (state.qIndex >= state.questions.length - 1) finishRound();
    else {
      state.qIndex += 1;
      renderCurrentQuestion();
    }
  });
}

// =========================================================
// STEP 2: 中文練習關卡（不劇透漸進提示 + 真人感配音）
// =========================================================
function renderBuilderQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const targetChars = Array.from(q.word);
  const allChars = getAllCharsPool();

  const relatedChars = [];
  (q.confusables || []).forEach((cw) => {
    for (const c of cw) {
      if (!targetChars.includes(c) && !relatedChars.includes(c)) relatedChars.push(c);
    }
  });
  const otherChars = shuffle(allChars.filter((c) => !targetChars.includes(c) && !relatedChars.includes(c)));
  const distractors = [...relatedChars, ...otherChars].slice(0, targetChars.length >= 3 ? 5 : 4);
  const tiles = shuffle([...targetChars, ...distractors]);

  const slotLabels = ['第一個字', '第二個字', '第三個字'];
  const slotsHtml = targetChars.map((_, idx) => `
    ${idx > 0 ? '<span class="builder-plus">＋</span>' : ''}
    <button class="builder-slot" id="slot-${idx}" aria-label="${slotLabels[idx] || `第 ${idx + 1} 個字`}">？</button>
  `).join('');
  const gridClass = tiles.length > 6 ? 'grid-4' : 'grid-6';

  const zhPromptSrc = getZhQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 考核題 · 組詞測驗</span>' : ''}
      <h2 class="prompt-text">${isExam ? '睇意思同例句填空，順次序拼出學過嘅詞語！' : `睇解釋同例句，順次序揀 ${targetChars.length} 個字拼出詞語！`}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀題目" title="再聽一次題目">🔊</button>
    </div>

    <div class="builder-stage">
      <div class="clue-card">
        ${renderMetaBadgesHTML(q, false)}
        <div class="clue-with-pic">
          ${renderWordPictureHTML(q.word, false, 'sm')}
          <div>
            <p class="clue-meaning">💡 意思：${q.meaning}</p>
            <p class="clue-sentence">例句：${q.sentence}</p>
          </div>
        </div>
        <div class="clue-actions">
          <button class="mini-speak-btn" id="btn-speak-zh-clue" type="button">🔊 聽題目意思</button>
          ${!isExam ? '<button class="hint-btn" id="btn-peek-word">👁️ 偷睇字形提示</button>' : ''}
        </div>
      </div>

      <div class="builder-slots ${targetChars.length >= 3 ? 'compact-3' : ''}">${slotsHtml}</div>
    </div>

    <div class="choices-row ${gridClass}" id="choices-row">
      ${tiles.map((ch, idx) => `
        <button class="choice-card" data-char="${ch}" data-tile-idx="${idx}">
          <span class="choice-char">${ch}</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">順次序撳 ${targetChars.length} 個單字拼成詞語！👆</div>
    </div>
  `;

  bindPromptSpeakButton(zhPromptSrc);
  const zhClueBtn = document.getElementById('btn-speak-zh-clue');
  if (zhClueBtn && zhPromptSrc) {
    zhClueBtn.addEventListener('click', () => playAudioSrc(zhPromptSrc));
  }

  const peekBtn = document.getElementById('btn-peek-word');
  if (peekBtn) {
    peekBtn.addEventListener('click', () => {
      playPopSfx();
      peekBtn.textContent = `提示字形：${q.word}`;
    });
  }

  const picked = [];
  let wrongAttempts = 0;
  const slotEls = targetChars.map((_, idx) => document.getElementById(`slot-${idx}`));
  const feedback = document.getElementById('feedback-banner');

  function syncSlots() {
    slotEls.forEach((slotEl, idx) => {
      slotEl.textContent = picked[idx] ? picked[idx].char : '？';
      slotEl.classList.toggle('filled', Boolean(picked[idx]));
    });
  }

  function clearPicked() {
    picked.forEach((p) => p.tileBtn.classList.remove('used-tile'));
    picked.length = 0;
    syncSlots();
  }

  slotEls.forEach((slotEl, idx) => {
    slotEl.addEventListener('click', () => {
      if (state.answeredCorrectly || picked.length === 0) return;
      playPopSfx();
      if (idx === 0) {
        clearPicked();
      } else if (picked.length > idx) {
        while (picked.length > idx) {
          const removed = picked.pop();
          removed.tileBtn.classList.remove('used-tile');
        }
        syncSlots();
      }
    });
  });

  document.querySelectorAll('#choices-row .choice-card').forEach((tileBtn) => {
    tileBtn.addEventListener('click', () => {
      if (state.answeredCorrectly || picked.length >= targetChars.length) return;
      const ch = tileBtn.dataset.char;
      playPopSfx();
      tileBtn.classList.add('used-tile');
      picked.push({ char: ch, tileBtn });
      syncSlots();

      if (picked.length === targetChars.length) {
        const formed = picked.map((p) => p.char).join('');
        if (formed === q.word) {
          state.answeredCorrectly = true;
          slotEls.forEach((s) => s.classList.add('correct'));
          playSuccessCue();
          state.stars += 2;
          awardHoney(1, slotEls[slotEls.length - 1]);
          recordLearnedWord(q.word, q.word);
          if (isExam) {
            recordReviewOutcome(q.word, true);
            state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
            renderProgressDots();
          }
          saveProgress();
          updateTopBarUI();

          feedback.className = 'feedback-banner success';
          feedback.innerHTML = `<span>🎉 拼對晒！「<strong>${q.word}</strong>」— ${q.fullSentence}</span>`;
          const zhTa = getZhTeachAudio(q.word);
          if (zhTa) {
            appendFeedbackAudioButtons(feedback, [
              { label: '🔊 聽讀音', src: zhTa.hk },
              { label: '🔊 聽例句', src: zhTa.sent }
            ]);
          }
          appendNextButton();
        } else if (isExam) {
          state.answeredCorrectly = true;
          playWrongCue();
          recordReviewOutcome(q.word, false);
          state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
          renderProgressDots();
          saveProgress();

          feedback.className = 'feedback-banner hint';
          feedback.innerHTML = `<span>📌 拼咗「${formed}」，正確寫法係「<strong>${q.word}</strong>」（${q.meaning}）</span>`;
          const zhTa = getZhTeachAudio(q.word);
          if (zhTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確讀音', src: zhTa.hk }]);
          appendNextButton();
        } else {
          wrongAttempts += 1;
          playWrongCue();
          feedback.className = 'feedback-banner hint';
          const sameLetters = Array.from(formed).sort().join('') === [...targetChars].sort().join('');
          if (sameLetters) {
            feedback.textContent = '啲字啱咗，不過次序調轉咗呀！調換次序再試下！';
          } else if (wrongAttempts === 1) {
            feedback.textContent = `拼出咗「${formed}」喎，未啱呀！再留意意思：「${q.meaning}」`;
          } else {
            feedback.textContent = `仲差少少！再睇下例句：「${q.sentence}」，換另一個字試下！`;
          }
          setTimeout(() => {
            if (!state.answeredCorrectly) clearPicked();
          }, 650);
        }
      }
    });
  });
}

function renderVocabQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const pool = getAllVocabPool();
  const distractorWords = [];

  (q.confusables || []).forEach((cw) => {
    if (cw !== q.word && !distractorWords.includes(cw)) distractorWords.push(cw);
  });
  const extra = shuffle(pool.map((x) => x.word).filter((w) => w !== q.word && !distractorWords.includes(w)));
  while (distractorWords.length < 3 && extra.length > 0) distractorWords.push(extra.shift());

  const options = shuffle([q.word, ...distractorWords.slice(0, 3)]);

  const zhPromptSrc = getZhQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 考核題 · 詞義辨字</span>' : ''}
      <h2 class="prompt-text">${isExam ? '🔎 測驗模式：睇解釋，揀出正確嘅詞語！' : '🔎 睇詞語意思同例句，搵出正確嘅詞語！'}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀題目" title="再聽一次題目">🔊</button>
    </div>

    <div class="clue-card">
      ${renderMetaBadgesHTML(q, false)}
      <div class="clue-with-pic">
        ${!isExam ? renderWordPictureHTML(q.word, false, 'sm') : ''}
        <div>
          <p class="clue-meaning">💡 意思：${q.meaning}</p>
          ${!isExam ? `<p class="clue-sentence">例句：${q.sentence}</p>` : '<p class="clue-sentence">🎯 考核模式：考下你分唔分得出形近字！</p>'}
        </div>
      </div>
      <div class="clue-actions">
        <button class="mini-speak-btn" id="btn-speak-zh-clue" type="button">🔊 聽題目意思</button>
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((w) => `
        <button class="choice-card" data-word="${w}">
          <span class="choice-word">${w}</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">邊張字卡先係正確詞語呢？👀</div>
    </div>
  `;

  bindPromptSpeakButton(zhPromptSrc);
  const zhClueBtn = document.getElementById('btn-speak-zh-clue');
  if (zhClueBtn && zhPromptSrc) {
    zhClueBtn.addEventListener('click', () => playAudioSrc(zhPromptSrc));
  }

  let wrongAttempts = 0;

  document.querySelectorAll('#choices-row .choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      const chosen = btn.dataset.word;
      const feedback = document.getElementById('feedback-banner');

      if (chosen === q.word) {
        state.answeredCorrectly = true;
        btn.classList.remove('tried-wrong');
        btn.classList.add('correct');
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, btn);
        recordLearnedWord(q.word, q.word);
        if (isExam) {
          recordReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🌟 答啱晒！「<strong>${q.word}</strong>」— ${q.fullSentence}</span>`;
        const zhTa = getZhTeachAudio(q.word);
        if (zhTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽讀音', src: zhTa.hk },
            { label: '🔊 聽例句', src: zhTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        btn.classList.add('wrong-exam');
        const rightBtn = document.querySelector(`#choices-row .choice-card[data-word="${q.word}"]`);
        if (rightBtn) rightBtn.classList.add('correct');
        playWrongCue();
        recordReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 你揀咗「${chosen}」，正確答案係「<strong>${q.word}</strong>」（${q.meaning}）</span>`;
        const zhTa = getZhTeachAudio(q.word);
        if (zhTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確讀音', src: zhTa.hk }]);
        appendNextButton();
      } else {
        wrongAttempts += 1;
        playWrongCue();
        btn.classList.remove('gentle-wobble');
        void btn.offsetWidth;
        btn.classList.add('gentle-wobble', 'tried-wrong');
        feedback.className = 'feedback-banner hint';
        if (wrongAttempts === 1) {
          feedback.textContent = `「${chosen}」唔係呢個意思喎！提示：「${q.meaning}」`;
        } else {
          feedback.textContent = `再諗諗！邊張字卡最符合例句：「${q.sentence}」？`;
        }
      }
    });
  });
}

function renderRadicalQuestion() {
  const q = state.questions[state.qIndex];
  const options = shuffle([q.target, ...q.distractors.slice(0, 3)]);

  const radPromptSrc = getRadicalQuizAudio(q);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      <h2 class="prompt-text">幫「${q.radicalName} (${q.radical})」搵返屬於佢嘅字寶寶上火車！</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀部首題目" title="再聽一次題目">🔊</button>
    </div>

    <div class="train-scene">
      <div class="train-track-row">
        <div class="locomotive"><span class="locomotive-emoji">🚂</span><strong>識字列車</strong></div>
        <div class="radical-coach">
          <div class="radical-glyph">${q.radical}</div>
          <div class="radical-info"><h3>${q.radicalName}</h3><p>${q.radicalMeaning}</p></div>
        </div>
        <div class="cargo-slot" id="cargo-slot" aria-label="火車貨卡位置"><span>拖過嚟或<br/>撳下面字卡</span></div>
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((ch) => `
        <button class="choice-card draggable-choice" draggable="true" data-char="${ch}">
          <span class="choice-char">${ch}</span>
          <span class="choice-sub">點我或拖上車</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">邊個字身上有「${q.radical}」呢？👀</div>
    </div>
  `;

  bindPromptSpeakButton(radPromptSrc);
  const cargoSlot = document.getElementById('cargo-slot');
  function handleRadicalChoice(ch, cardEl) {
    if (state.answeredCorrectly) return;
    const feedback = document.getElementById('feedback-banner');
    if (ch === q.target) {
      state.answeredCorrectly = true;
      cardEl.classList.remove('tried-wrong');
      cardEl.classList.add('correct');
      cargoSlot.classList.add('filled');
      cargoSlot.textContent = q.target;
      playSuccessCue();
      state.stars += 2;
      awardHoney(1, cardEl);
      recordLearnedWord(`${q.target} (${q.targetWord})`, q.targetWord);
      saveProgress();
      updateTopBarUI();

      feedback.className = 'feedback-banner success';
      feedback.innerHTML = `<span>🚂 嘟嘟！啱晒！「<strong>${q.target}</strong>」屬於${q.radicalName}家族（${q.targetWord}）！</span>`;
      const radTa = q.targetWord ? getZhTeachAudio(q.targetWord) : null;
      if (radTa) {
        appendFeedbackAudioButtons(feedback, [{ label: `🔊 聽「${q.targetWord}」`, src: radTa.hk }]);
      }
      appendNextButton();
    } else {
      playWrongCue();
      cardEl.classList.remove('gentle-wobble');
      void cardEl.offsetWidth;
      cardEl.classList.add('gentle-wobble', 'tried-wrong');
      feedback.className = 'feedback-banner hint';
      feedback.textContent = `「${ch}」字入面搵唔到「${q.radical}」部首喎，搵下「${q.radicalMeaning}」嘅字寶寶！`;
    }
  }

  document.querySelectorAll('#choices-row .choice-card').forEach((card) => {
    card.addEventListener('click', () => handleRadicalChoice(card.dataset.char, card));
    card.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', card.dataset.char));
  });
  cargoSlot.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!state.answeredCorrectly) cargoSlot.classList.add('drag-over');
  });
  cargoSlot.addEventListener('dragleave', () => cargoSlot.classList.remove('drag-over'));
  cargoSlot.addEventListener('drop', (e) => {
    e.preventDefault();
    cargoSlot.classList.remove('drag-over');
    const ch = e.dataTransfer.getData('text/plain');
    const cardEl = document.querySelector(`#choices-row .choice-card[data-char="${ch}"]`);
    if (cardEl) handleRadicalChoice(ch, cardEl);
  });
}

// =========================================================
// STEP 1C & 2 (ZH): 🖼️ 看圖聽音識詞 (圖卡配對中文詞語)
// =========================================================
function renderZhPictureQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const pool = getAllVocabPool();
  const distractors = pickUniquePictureDistractors(q, pool, 3, false);
  const options = shuffle([q, ...distractors]);

  const zhPromptSrc = getZhQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 考核題 · 看圖識詞</span>' : ''}
      <h2 class="prompt-text">${isExam ? '🖼️ 測驗：睇圖畫同聽讀音，揀出正確嘅中文詞語！' : '🖼️ 睇圖畫＋聽廣東話提示，搵出啱嗰張中文詞語卡！'}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀題目" title="再聽一次題目">🔊</button>
    </div>

    <div class="clue-card">
      ${renderMetaBadgesHTML(q, false)}
      <div class="clue-with-pic">
        ${renderWordPictureHTML(q.word, false, 'lg')}
        <div>
          <p class="clue-meaning">💡 意思：${q.meaning}</p>
          ${!isExam ? `<p class="clue-sentence">例句：${q.sentence}</p>` : ''}
        </div>
      </div>
      <div class="clue-actions">
        <button class="mini-speak-btn" id="btn-speak-zh-clue" type="button">🔊 聽題目意思</button>
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((opt) => `
        <button class="choice-card" data-word="${opt.word}">
          <span class="choice-word">${opt.word}</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">睇下上面幅圖，邊張中文詞語卡先啱呢？👀</div>
    </div>
  `;

  bindPromptSpeakButton(zhPromptSrc);
  const zhClueBtn = document.getElementById('btn-speak-zh-clue');
  if (zhClueBtn && zhPromptSrc) {
    zhClueBtn.addEventListener('click', () => playAudioSrc(zhPromptSrc));
  }

  document.querySelectorAll('#choices-row .choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      const chosen = btn.dataset.word;
      const feedback = document.getElementById('feedback-banner');

      if (chosen === q.word) {
        state.answeredCorrectly = true;
        btn.classList.remove('tried-wrong');
        btn.classList.add('correct');
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, btn);
        recordLearnedWord(q.word, q.word);
        if (isExam) {
          recordReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🌟 答啱晒！「<strong>${q.word}</strong>」— ${q.fullSentence}</span>`;
        const zhTa = getZhTeachAudio(q.word);
        if (zhTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽讀音', src: zhTa.hk },
            { label: '🔊 聽例句', src: zhTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        btn.classList.add('wrong-exam');
        const rightBtn = document.querySelector(`#choices-row .choice-card[data-word="${q.word}"]`);
        if (rightBtn) rightBtn.classList.add('correct');
        playWrongCue();
        recordReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 你揀咗「${chosen}」，正確答案係「<strong>${q.word}</strong>」（${q.meaning}）</span>`;
        const zhTa = getZhTeachAudio(q.word);
        if (zhTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確讀音', src: zhTa.hk }]);
        appendNextButton();
      } else {
        playWrongCue();
        btn.classList.remove('gentle-wobble');
        void btn.offsetWidth;
        btn.classList.add('gentle-wobble', 'tried-wrong');
        feedback.className = 'feedback-banner hint';
        feedback.textContent = `「${chosen}」唔係幅圖嘅意思喎！再睇清楚：${q.meaning}`;
      }
    });
  });
}

// =========================================================
// STEP 2A (EN): 🖼️ 聽音看圖配對（聽英文讀音揀圖卡）
// =========================================================
function renderEnPictureQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const pool = getAllEnglishPool();
  const distractors = pickUniquePictureDistractors(q, pool, 3, true);
  const options = shuffle([q, ...distractors]);

  const enWordSrc = getEnSpellAudio(q.word);
  const enMeaningSrc = getEnQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 English Quiz · Picture Match</span>' : ''}
      <h2 class="prompt-text">${isExam ? '🖼️ 測驗：Listen & pick the right picture!' : '🎧 聽英文讀音，揀出啱嗰張可愛圖卡！'}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="聽英文發音" title="再聽一次英文">🔊</button>
    </div>

    <div class="clue-card">
      ${renderMetaBadgesHTML(q, true)}
      <p class="clue-meaning">${isExam ? '🎧 聽住英文發音，睇下邊張圖卡代表呢個字！' : `🔊 按喇叭再聽一次讀音，搵出對應「${q.zh || q.word}」嘅圖畫！`}</p>
      <div class="clue-actions">
        <button class="mini-speak-btn" id="btn-speak-en-word" type="button">🔊 聽英文發音</button>
        ${!isExam && q.zh ? '<button class="mini-speak-btn" id="btn-speak-en-meaning" type="button">🗣️ 聽中文提示</button>' : ''}
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((opt) => `
        <button class="choice-card is-pic-card" data-word="${opt.word}" aria-label="${opt.zh || opt.word}">
          ${renderWordPictureHTML(opt.word, true, 'md')}
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">Tap the picture that matches what you hear! 👆</div>
    </div>
  `;

  bindPromptSpeakButton(enWordSrc);
  const wordBtn = document.getElementById('btn-speak-en-word');
  if (wordBtn && enWordSrc) wordBtn.addEventListener('click', () => playAudioSrc(enWordSrc));
  const meaningBtn = document.getElementById('btn-speak-en-meaning');
  if (meaningBtn && enMeaningSrc) meaningBtn.addEventListener('click', () => playAudioSrc(enMeaningSrc));

  function revealCaptionsOnCards() {
    document.querySelectorAll('#choices-row .choice-card.is-pic-card').forEach((card) => {
      if (card.querySelector('.pic-card-caption')) return;
      const cap = document.createElement('span');
      cap.className = 'pic-card-caption';
      cap.textContent = card.dataset.word;
      card.appendChild(cap);
    });
  }

  document.querySelectorAll('#choices-row .choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      const chosen = btn.dataset.word;
      const feedback = document.getElementById('feedback-banner');

      if (chosen === q.word) {
        state.answeredCorrectly = true;
        btn.classList.remove('tried-wrong');
        btn.classList.add('correct');
        revealCaptionsOnCards();
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, btn);
        recordLearnedEnglish(q);
        if (isExam) {
          recordEnReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        const zhPart = q.zh ? `（${q.zh}）` : '';
        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🌟 Awesome! "<strong>${q.word}</strong>"${zhPart}</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽發音', src: enTa.word },
            { label: '🔊 聽例句', src: enTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        btn.classList.add('wrong-exam');
        const rightBtn = document.querySelector(`#choices-row .choice-card[data-word="${q.word}"]`);
        if (rightBtn) rightBtn.classList.add('correct');
        revealCaptionsOnCards();
        playWrongCue();
        recordEnReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        const zhPart = q.zh ? `（${q.zh}）` : '';
        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 Correct picture: "<strong>${q.word}</strong>"${zhPart}</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確發音', src: enTa.word }]);
        appendNextButton();
      } else {
        playWrongCue();
        btn.classList.remove('gentle-wobble');
        void btn.offsetWidth;
        btn.classList.add('gentle-wobble', 'tried-wrong');
        const chosenItem = findEnglishItem(chosen);
        feedback.className = 'feedback-banner hint';
        feedback.textContent = `呢張係「${chosenItem.zh || chosen}」呀，再聽多次讀音搵搵睇！`;
      }
    });
  });
}

// =========================================================
// STEP 2 (EN): 英文練習關卡（不劇透漸進提示 + 真人感配音）
// =========================================================
function renderEnListenQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const distractors = pickEnglishDistractors(q, 3);
  const options = shuffle([q, ...distractors]);
  const blankedSent = blankEnglishSentence(q);

  const enPromptSrc = getEnQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 English Quiz · Vocabulary</span>' : ''}
      <h2 class="prompt-text">${isExam ? '🔎 測驗：Choose the matching English word!' : '🔎 睇中文解釋同例句填空，揀出正確英文字！'}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀題目中文意思" title="再聽一次題目">🔊</button>
    </div>

    <div class="clue-card">
      ${renderMetaBadgesHTML(q, true)}
      <p class="clue-meaning">${q.zh ? `💡 中文意思：${q.zh}` : '💡 Pick the matching English word!'}</p>
      ${blankedSent && !isExam ? `<p class="clue-sentence">💬 "${blankedSent}"</p>` : ''}
      <div class="clue-actions">
        <button class="mini-speak-btn" id="btn-speak-en-meaning" type="button">🔊 聽中文意思</button>
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((opt) => `
        <button class="choice-card" data-word="${opt.word}">
          <span class="choice-en-word">${opt.word}</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">Tap the matching English word! 👆</div>
    </div>
  `;

  bindPromptSpeakButton(enPromptSrc);
  const enMeaningBtn = document.getElementById('btn-speak-en-meaning');
  if (enMeaningBtn && enPromptSrc) {
    enMeaningBtn.addEventListener('click', () => playAudioSrc(enPromptSrc));
  }

  let wrongAttempts = 0;

  document.querySelectorAll('#choices-row .choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      const chosen = btn.dataset.word;
      const feedback = document.getElementById('feedback-banner');

      if (chosen === q.word) {
        state.answeredCorrectly = true;
        btn.classList.remove('tried-wrong');
        btn.classList.add('correct');
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, btn);
        recordLearnedEnglish(q);
        if (isExam) {
          recordEnReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        const zhPart = q.zh ? `（${q.zh}）` : '';
        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🌟 Awesome! "<strong>${q.word}</strong>"${zhPart}</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽發音', src: enTa.word },
            { label: '🔊 聽例句', src: enTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        btn.classList.add('wrong-exam');
        const rightBtn = document.querySelector(`#choices-row .choice-card[data-word="${q.word}"]`);
        if (rightBtn) rightBtn.classList.add('correct');
        playWrongCue();
        recordEnReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        const zhPart = q.zh ? `（${q.zh}）` : '';
        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 You picked "${chosen}". Correct word: "<strong>${q.word}</strong>"${zhPart}</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確發音', src: enTa.word }]);
        appendNextButton();
      } else {
        wrongAttempts += 1;
        playWrongCue();
        btn.classList.remove('gentle-wobble');
        void btn.offsetWidth;
        btn.classList.add('gentle-wobble', 'tried-wrong');
        feedback.className = 'feedback-banner hint';
        if (wrongAttempts === 1) {
          feedback.textContent = `「${chosen}」唔係呢個字喎！再睇清楚意思${q.zh ? `（${q.zh}）` : ''}！`;
        } else {
          feedback.textContent = `仲未中喎！${blankedSent ? `留意例句："${blankedSent}"` : '再試下揀另一張字卡！'}`;
        }
      }
    });
  });
}

function renderEnSpellQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  const rawLower = q.word.toLowerCase();
  const targetLetters = Array.from(rawLower.replace(/\s+/g, ''));
  const targetComparable = rawLower.replace(/\s+/g, '');
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const distractors = [];
  const vowelPool = ['a', 'e', 'i', 'o', 'u', 'r', 's', 't', 'l', 'n'];
  for (const v of shuffle(vowelPool)) {
    if (distractors.length >= 3) break;
    if (!targetLetters.includes(v)) distractors.push(v);
  }
  while (distractors.length < 3) {
    const ch = alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!targetLetters.includes(ch) && !distractors.includes(ch)) distractors.push(ch);
  }
  const tiles = shuffle([...targetLetters, ...distractors]);
  const isCompact = targetLetters.length >= 8;
  const blankedSent = blankEnglishSentence(q);

  let slotCounter = 0;
  const slotsHtml = Array.from(rawLower).map((ch) => {
    if (ch === ' ') return '<span class="spell-space-gap" aria-hidden="true"></span>';
    const idx = slotCounter++;
    return `<button class="spell-slot ${isCompact ? 'compact' : ''}" data-slot="${idx}" aria-label="Letter ${idx + 1}">_</button>`;
  }).join('');

  const enSpellSrc = getEnSpellAudio(q.word);
  const enMeaningSrc = getEnQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 English Quiz · Spelling</span>' : ''}
      <h2 class="prompt-text">${isExam ? '🔤 測驗：Spell the English word!' : '🔤 睇意思並順次序串出英文字！'}</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="聽英文發音" title="聽英文發音">🔊</button>
    </div>

    <div class="builder-stage">
      <div class="clue-card">
        ${renderMetaBadgesHTML(q, true)}
        <div class="clue-with-pic">
          ${renderWordPictureHTML(q.word, true, 'sm')}
          <div>
            <p class="clue-meaning">${q.zh ? `💡 中文意思：${q.zh}（共 ${targetLetters.length} 個字母）` : `💡 Spell the word (${targetLetters.length} letters)`}</p>
            ${!isExam && blankedSent ? `<p class="clue-sentence">💬 "${blankedSent}"</p>` : ''}
          </div>
        </div>
        <div class="clue-actions">
          <button class="mini-speak-btn" id="btn-speak-en-word" type="button">🔊 聽英文發音</button>
          <button class="mini-speak-btn" id="btn-speak-en-meaning" type="button">🔊 聽中文意思</button>
          ${!isExam ? '<button class="hint-btn" id="btn-spell-next-hint" type="button">💡 提示下個字母</button>' : ''}
          ${!isExam ? '<button class="hint-btn" id="btn-peek-spell" type="button">👁️ 偷睇串法提示</button>' : ''}
        </div>
      </div>

      <div class="spell-slots" id="spell-slots">${slotsHtml}</div>
    </div>

    <div class="spell-tiles" id="spell-tiles">
      ${tiles.map((ch, idx) => `<button class="letter-tile" data-letter="${ch}" data-tile-idx="${idx}">${ch}</button>`).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">Tap the letters in order to spell! (Tap slot to undo)</div>
    </div>
  `;

  bindPromptSpeakButton(enSpellSrc);
  const spellWordBtn = document.getElementById('btn-speak-en-word');
  if (spellWordBtn && enSpellSrc) {
    spellWordBtn.addEventListener('click', () => playAudioSrc(enSpellSrc));
  }
  const spellMeaningBtn = document.getElementById('btn-speak-en-meaning');
  if (spellMeaningBtn && enMeaningSrc) {
    spellMeaningBtn.addEventListener('click', () => playAudioSrc(enMeaningSrc));
  }

  const peekBtn = document.getElementById('btn-peek-spell');
  if (peekBtn) {
    peekBtn.addEventListener('click', () => {
      playPopSfx();
      peekBtn.textContent = `Hint: ${q.word}`;
    });
  }

  const picked = [];
  let wrongAttempts = 0;
  const slotEls = Array.from(document.querySelectorAll('#spell-slots .spell-slot'));
  const tileEls = Array.from(document.querySelectorAll('#spell-tiles .letter-tile'));
  const feedback = document.getElementById('feedback-banner');

  tiles.forEach((ch) => {
    const ls = getEnLetterAudio(ch);
    if (ls) prefetchAudioSrc(ls);
  });

  function updateSpellHintHighlight() {
    tileEls.forEach((btn) => btn.classList.remove('is-hint-target'));
    if (isExam || wrongAttempts < 2 || state.answeredCorrectly) return;
    const expected = targetLetters[picked.length];
    if (!expected) return;
    const matchBtn = tileEls.find((btn) => !btn.classList.contains('used-tile') && btn.dataset.letter === expected);
    if (matchBtn) matchBtn.classList.add('is-hint-target');
  }

  function syncSpellSlots() {
    slotEls.forEach((slotEl, i) => {
      slotEl.textContent = picked[i] ? picked[i].letter : '_';
      slotEl.classList.toggle('filled', Boolean(picked[i]));
      slotEl.classList.remove('slot-wrong');
    });
    updateSpellHintHighlight();
  }

  function clearSpellPicked() {
    picked.forEach((p) => p.tileBtn.classList.remove('used-tile'));
    picked.length = 0;
    syncSpellSlots();
  }

  function pickSpellTile(tileBtn, speakLetter = true) {
    if (state.answeredCorrectly || picked.length >= targetLetters.length) return;
    const letter = tileBtn.dataset.letter;
    const ls = speakLetter ? getEnLetterAudio(letter) : null;
    if (ls) playAudioSrc(ls);
    else playPopSfx();

    tileBtn.classList.add('used-tile');
    tileBtn.classList.remove('is-hint-target');
    picked.push({ letter, tileBtn });
    syncSpellSlots();

    if (picked.length === targetLetters.length) {
      const formed = picked.map((p) => p.letter).join('');
      if (formed === targetComparable) {
        state.answeredCorrectly = true;
        tileEls.forEach((btn) => btn.classList.remove('is-hint-target'));
        slotEls.forEach((s) => s.classList.add('correct'));
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, tileBtn);
        recordLearnedEnglish(q);
        if (isExam) {
          recordEnReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        const zhPart = q.zh ? `（${q.zh}）` : '';
        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🎉 Well done! "<strong>${q.word}</strong>"${zhPart}</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽發音', src: enTa.word },
            { label: '🔊 聽例句', src: enTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        playWrongCue();
        recordEnReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 Spelled "${formed}". Correct spelling: "<strong>${q.word}</strong>"</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確發音', src: enTa.word }]);
        appendNextButton();
      } else {
        wrongAttempts += 1;
        playWrongCue();
        let mismatchCount = 0;
        slotEls.forEach((s, i) => {
          if (picked[i] && picked[i].letter !== targetLetters[i]) {
            s.classList.add('slot-wrong');
            mismatchCount += 1;
          }
        });
        feedback.className = 'feedback-banner hint';
        if (wrongAttempts === 1) {
          feedback.textContent = `你串咗 "${formed}"，有 ${mismatchCount} 個位置未啱喎！再慢慢試一次！`;
        } else {
          feedback.textContent = `仲未啱呀！下面閃緊金色光框嘅係下一個正確字母，亦可以撳「💡 提示下個字母」！`;
        }
        setTimeout(() => {
          if (!state.answeredCorrectly) clearSpellPicked();
        }, 800);
      }
    }
  }

  const nextHintBtn = document.getElementById('btn-spell-next-hint');
  if (nextHintBtn && !isExam) {
    nextHintBtn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      // Rewind any mismatched suffix back to the longest valid prefix
      let validPrefixLen = 0;
      while (validPrefixLen < picked.length && picked[validPrefixLen].letter === targetLetters[validPrefixLen]) {
        validPrefixLen += 1;
      }
      while (picked.length > validPrefixLen) {
        const removed = picked.pop();
        removed.tileBtn.classList.remove('used-tile');
      }
      syncSpellSlots();

      const expected = targetLetters[picked.length];
      if (!expected) return;
      const matchBtn = tileEls.find((btn) => !btn.classList.contains('used-tile') && btn.dataset.letter === expected);
      if (matchBtn) {
        feedback.className = 'feedback-banner neutral';
        feedback.textContent = `💡 小幫手已幫你填入第 ${picked.length + 1} 個字母 "${expected}"！`;
        pickSpellTile(matchBtn, true);
      }
    });
  }

  slotEls.forEach((slotEl) => {
    slotEl.addEventListener('click', () => {
      if (state.answeredCorrectly || picked.length === 0) return;
      playPopSfx();
      const removed = picked.pop();
      removed.tileBtn.classList.remove('used-tile');
      syncSpellSlots();
    });
  });

  tileEls.forEach((tileBtn) => {
    tileBtn.addEventListener('click', () => pickSpellTile(tileBtn, true));
  });
}

function renderEnTranslateQuestion(isExam = false) {
  const q = state.questions[state.qIndex];
  if (!q.zh) {
    renderEnListenQuestion(isExam);
    return;
  }

  const distractors = pickEnglishDistractors(q, 3);
  const options = shuffle([q, ...distractors]);
  const blankedSent = blankEnglishSentence(q);

  const enPromptSrc = getEnQuizAudio(q.word);
  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      ${isExam ? '<span class="exam-badge">📝 English Quiz · Meaning Match</span>' : ''}
      <h2 class="prompt-text">🔄 邊一個英文生字代表下面呢個中文意思？</h2>
      <button class="speak-circle-btn" id="btn-speak-question" type="button" aria-label="朗讀中文意思" title="再聽一次題目">🔊</button>
    </div>

    <div class="clue-card">
      ${renderMetaBadgesHTML(q, true)}
      <div class="clue-with-pic">
        ${renderWordPictureHTML(q.word, true, 'md')}
        <div>
          <p class="clue-meaning" style="font-size:28px;">🏮「${q.zh}」</p>
          ${!isExam && blankedSent ? `<p class="clue-sentence">💬 "${blankedSent}"</p>` : ''}
        </div>
      </div>
      <div class="clue-actions">
        <button class="mini-speak-btn" id="btn-speak-en-meaning" type="button">🔊 聽中文意思</button>
      </div>
    </div>

    <div class="choices-row grid-4" id="choices-row">
      ${options.map((opt) => `
        <button class="choice-card" data-word="${opt.word}">
          <span class="choice-en-word">${opt.word}</span>
        </button>
      `).join('')}
    </div>

    <div class="feedback-action-row" id="feedback-action-row">
      <div class="feedback-banner neutral" id="feedback-banner">揀出對應「${q.zh}」嘅英文生字！👆</div>
    </div>
  `;

  bindPromptSpeakButton(enPromptSrc);
  const transMeaningBtn = document.getElementById('btn-speak-en-meaning');
  if (transMeaningBtn && enPromptSrc) {
    transMeaningBtn.addEventListener('click', () => playAudioSrc(enPromptSrc));
  }

  document.querySelectorAll('#choices-row .choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.answeredCorrectly) return;
      const chosen = btn.dataset.word;
      const feedback = document.getElementById('feedback-banner');

      if (chosen === q.word) {
        state.answeredCorrectly = true;
        btn.classList.remove('tried-wrong');
        btn.classList.add('correct');
        playSuccessCue();
        state.stars += 2;
        awardHoney(1, btn);
        recordLearnedEnglish(q);
        if (isExam) {
          recordEnReviewOutcome(q.word, true);
          state.reviewResults[state.qIndex] = { word: q.word, passed: true, item: q };
          renderProgressDots();
        }
        saveProgress();
        updateTopBarUI();

        feedback.className = 'feedback-banner success';
        feedback.innerHTML = `<span>🌟 啱晒！「${q.zh}」就係 "<strong>${q.word}</strong>"！</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) {
          appendFeedbackAudioButtons(feedback, [
            { label: '🔊 聽發音', src: enTa.word },
            { label: '🔊 聽例句', src: enTa.sent }
          ]);
        }
        appendNextButton();
      } else if (isExam) {
        state.answeredCorrectly = true;
        btn.classList.add('wrong-exam');
        const rightBtn = document.querySelector(`#choices-row .choice-card[data-word="${q.word}"]`);
        if (rightBtn) rightBtn.classList.add('correct');
        playWrongCue();
        recordEnReviewOutcome(q.word, false);
        state.reviewResults[state.qIndex] = { word: q.word, passed: false, item: q };
        renderProgressDots();
        saveProgress();

        feedback.className = 'feedback-banner hint';
        feedback.innerHTML = `<span>📌 「${q.zh}」正確英文係 "<strong>${q.word}</strong>"</span>`;
        const enTa = getEnTeachAudio(q.word);
        if (enTa) appendFeedbackAudioButtons(feedback, [{ label: '🔊 聽正確發音', src: enTa.word }]);
        appendNextButton();
      } else {
        playWrongCue();
        btn.classList.remove('gentle-wobble');
        void btn.offsetWidth;
        btn.classList.add('gentle-wobble', 'tried-wrong');
        feedback.className = 'feedback-banner hint';
        feedback.textContent = `"${chosen}" 唔係「${q.zh}」呀，再諗諗揀另一個！`;
      }
    });
  });
}

// =========================================================
// STEP 3: 溫故知新小測驗設定 (中文 & 英文)
// =========================================================
function renderReviewSetup() {
  renderProgressDots();
  const learnedItems = getLearnedVocabItems();
  const weakItems = getWeakVocabItems();
  const allPool = getAllVocabPool();

  if (state.reviewConfig.scope === 'learned' && learnedItems.length === 0) {
    state.reviewConfig.scope = 'all';
  }
  const scope = state.reviewConfig.scope;
  const style = state.reviewConfig.style;
  const examCount = Number(state.reviewConfig.count) || 32;
  const targetCount = Math.min(examCount >= 999 ? allPool.length : examCount, allPool.length);

  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      <h2 class="prompt-text">📝 中文溫故知新大考卷：揀好題數同範圍就開考！</h2>
    </div>

    <div class="review-setup">
      <div class="review-option-grid">
        <button class="review-scope-btn ${scope === 'learned' ? 'selected' : ''}" data-scope="learned" ${learnedItems.length === 0 ? 'disabled' : ''}>
          <strong>📖 考已學過嘅字詞</strong>
          <span>目前有 ${learnedItems.length} 組已學詞語（優先抽未熟字）</span>
        </button>

        <button class="review-scope-btn ${scope === 'custom' ? 'selected' : ''}" data-scope="custom">
          <strong>🎯 家長自選字詞嚟考</strong>
          <span>自己勾選想考邊幾個字（如昆蟲/環境/保護）</span>
        </button>

        <button class="review-scope-btn ${scope === 'all' ? 'selected' : ''}" data-scope="all">
          <strong>🎲 全詞庫隨機抽考</strong>
          <span>從全部 ${allPool.length} 組隨機抽出 ${targetCount} 題</span>
        </button>
      </div>

      ${scope === 'custom' ? `
        <div class="review-picker-wrap">
          <div class="review-picker-header">
            <span>已揀選 <strong id="picked-count">${state.reviewConfig.selectedWords.length}</strong> 個字詞：</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="mini-speak-btn" id="btn-pick-all-zh">✅ 全選 (${allPool.length})</button>
              <button class="mini-speak-btn" id="btn-pick-nature">🌿 揀自然生態詞</button>
              <button class="mini-speak-btn" id="btn-pick-clear">清空</button>
            </div>
          </div>
          <div class="review-word-picker" id="review-word-picker">
            ${[...ZH_CATEGORIES.filter((c) => c.id !== 'all'), { id: 'custom', label: '✨ 家長自訂' }].map((cat) => {
              const catItems = allPool.filter((it) => (it.category || 'custom') === cat.id);
              if (catItems.length === 0) return '';
              return `
                <div class="group-section-block">
                  <h4 class="group-section-title">${cat.label} (${catItems.length})</h4>
                  <div class="review-word-picker">
                    ${catItems.map((item) => {
                      const sel = state.reviewConfig.selectedWords.includes(item.word);
                      return `<button class="picker-chip ${sel ? 'selected' : ''}" data-word="${item.word}">${item.word}</button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="clue-actions">
        <span style="font-weight:800;font-size:15px;">考卷長度：</span>
        <button class="picker-chip ${examCount === 12 ? 'selected' : ''}" data-zh-count="12">⚡ 12 題 (~3分鐘)</button>
        <button class="picker-chip ${examCount === 24 ? 'selected' : ''}" data-zh-count="24">📝 24 題 (~6-8分鐘)</button>
        <button class="picker-chip ${examCount === 32 ? 'selected' : ''}" data-zh-count="32">🏆 32 題大考卷 (~8-12分鐘)</button>
        <button class="picker-chip ${examCount >= 999 ? 'selected' : ''}" data-zh-count="999">👑 全庫總考 (${allPool.length}題)</button>
      </div>

      <div class="clue-actions">
        <span style="font-weight:800;font-size:15px;">測驗方式：</span>
        <button class="picker-chip ${style === 'mixed' ? 'selected' : ''}" data-style="mixed">🔀 混合（看圖 ＋ 辨字 ＋ 拼字）</button>
        <button class="picker-chip ${style === 'zh-picture' ? 'selected' : ''}" data-style="zh-picture">🖼️ 看圖識詞 (4選1)</button>
        <button class="picker-chip ${style === 'vocab' ? 'selected' : ''}" data-style="vocab">🔎 詞義辨字 (4選1)</button>
        <button class="picker-chip ${style === 'builder' ? 'selected' : ''}" data-style="builder">🧩 詞語拼詞 (選字組詞)</button>
      </div>

      <button id="btn-start-review" class="big-action-btn primary">🚀 開始中文大考卷 (${scope === 'custom' ? (state.reviewConfig.selectedWords.length || '未選') : (scope === 'learned' ? Math.min(targetCount, learnedItems.length) : targetCount)} 題)！</button>
    </div>
  `;

  document.querySelectorAll('.review-scope-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      playPopSfx();
      state.reviewConfig.scope = btn.dataset.scope;
      renderReviewSetup();
    });
  });

  document.querySelectorAll('[data-zh-count]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPopSfx();
      state.reviewConfig.count = Number(btn.dataset.zhCount) || 32;
      renderReviewSetup();
    });
  });

  document.querySelectorAll('[data-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPopSfx();
      state.reviewConfig.style = btn.dataset.style;
      renderReviewSetup();
    });
  });

  if (scope === 'custom') {
    document.querySelectorAll('#review-word-picker .picker-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        playPopSfx();
        const w = chip.dataset.word;
        const idx = state.reviewConfig.selectedWords.indexOf(w);
        if (idx >= 0) state.reviewConfig.selectedWords.splice(idx, 1);
        else state.reviewConfig.selectedWords.push(w);
        chip.classList.toggle('selected');
        document.getElementById('picked-count').textContent = String(state.reviewConfig.selectedWords.length);
      });
    });

    const pickAllZhBtn = document.getElementById('btn-pick-all-zh');
    if (pickAllZhBtn) {
      pickAllZhBtn.addEventListener('click', () => {
        playPopSfx();
        state.reviewConfig.selectedWords = allPool.map((p) => p.word);
        renderReviewSetup();
      });
    }

    document.getElementById('btn-pick-nature').addEventListener('click', () => {
      playPopSfx();
      const natureSample = ['昆蟲', '植物', '環境', '保護', '棲息', '繁殖', '遷徙', '哺乳類'];
      state.reviewConfig.selectedWords = natureSample.filter((w) => allPool.some((p) => p.word === w));
      renderReviewSetup();
    });

    document.getElementById('btn-pick-clear').addEventListener('click', () => {
      playPopSfx();
      state.reviewConfig.selectedWords = [];
      renderReviewSetup();
    });
  }

  document.getElementById('btn-start-review').addEventListener('click', () => {
    let items = [];
    if (scope === 'learned') {
      const weak = shuffle(weakItems);
      const mastered = shuffle(learnedItems.filter((it) => !weak.some((w) => w.word === it.word)));
      items = [...weak, ...mastered].slice(0, targetCount);
    } else if (scope === 'custom') {
      items = state.reviewConfig.selectedWords.map((w) => findVocabItem(w));
      if (items.length === 0) {
        playWrongCue();
        return;
      }
    } else {
      items = filterAndOrderByLevel(allPool, 'all', state.zhLevel, targetCount);
    }
    launchReviewWithItems(items, state.reviewConfig.style);
  });
}

function launchReviewWithItems(items, style = 'mixed') {
  state.currentMode = 'review';
  state.qIndex = 0;
  state.roundWords = [];
  state.reviewResults = [];
  state.examStartedAt = Date.now();
  els.hudModeName.textContent = '📝 中文溫故知新大考卷';

  const ordered = shuffle(items);

  state.questions = ordered.map((item, idx) => {
    const len = Array.from(item.word).length;
    const canBuild = len >= 2 && len <= 3;
    let qType = 'vocab';
    if (style === 'zh-picture') qType = 'zh-picture';
    else if (style === 'builder' && canBuild) qType = 'builder';
    else if (style === 'mixed') {
      const r = idx % 3;
      if (r === 1 && canBuild) qType = 'builder';
      else if (r === 2) qType = 'zh-picture';
    }
    return { ...item, _quizType: qType };
  });

  prefetchRoundAudio();
  showScreen('game');
  renderCurrentQuestion();
}

function renderEnReviewSetup() {
  renderProgressDots();
  const learnedItems = getLearnedEnglishItems();
  const weakItems = getWeakEnglishItems();
  const allPool = getAllEnglishPool();

  if (state.enReviewConfig.scope === 'learned' && learnedItems.length === 0) {
    state.enReviewConfig.scope = 'all';
  }
  const scope = state.enReviewConfig.scope;
  const style = state.enReviewConfig.style;
  const examCount = Number(state.enReviewConfig.count) || 32;
  const targetCount = Math.min(examCount >= 999 ? allPool.length : examCount, allPool.length);

  els.gameBoard.innerHTML = `
    <div class="prompt-bar">
      <h2 class="prompt-text">📝 英文溫故知新大考卷：揀好題數同範圍就開考！</h2>
    </div>

    <div class="review-setup">
      <div class="review-option-grid">
        <button class="review-scope-btn ${scope === 'learned' ? 'selected' : ''}" data-scope="learned" ${learnedItems.length === 0 ? 'disabled' : ''}>
          <strong>📖 考已學過嘅英文生字</strong>
          <span>目前有 ${learnedItems.length} 個已學生字（優先抽未熟字）</span>
        </button>

        <button class="review-scope-btn ${scope === 'custom' ? 'selected' : ''}" data-scope="custom">
          <strong>🎯 家長自選英文生字</strong>
          <span>自己勾選想考邊幾個英文生字</span>
        </button>

        <button class="review-scope-btn ${scope === 'all' ? 'selected' : ''}" data-scope="all">
          <strong>🎲 全詞庫隨機抽考</strong>
          <span>從全部 ${allPool.length} 個隨機抽出 ${targetCount} 題</span>
        </button>
      </div>

      ${scope === 'custom' ? `
        <div class="review-picker-wrap">
          <div class="review-picker-header">
            <span>已揀選 <strong id="en-picked-count">${state.enReviewConfig.selectedWords.length}</strong> 個英文生字：</span>
            <div style="display:flex;gap:8px;">
              <button class="mini-speak-btn" id="btn-en-pick-all">全選</button>
              <button class="mini-speak-btn" id="btn-en-pick-clear">清空</button>
            </div>
          </div>
          <div class="review-word-picker" id="en-review-word-picker">
            ${[...EN_CATEGORIES.filter((c) => c.id !== 'all'), { id: 'custom', label: '✨ Custom' }].map((cat) => {
              const catItems = allPool.filter((it) => (it.category || 'custom') === cat.id);
              if (catItems.length === 0) return '';
              return `
                <div class="group-section-block">
                  <h4 class="group-section-title">${cat.label} (${catItems.length})</h4>
                  <div class="review-word-picker">
                    ${catItems.map((item) => {
                      const sel = state.enReviewConfig.selectedWords.includes(item.word);
                      return `<button class="picker-chip ${sel ? 'selected' : ''}" data-word="${item.word}">${item.word}${item.zh ? ` (${item.zh})` : ''}</button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="clue-actions">
        <span style="font-weight:800;font-size:15px;">考卷長度：</span>
        <button class="picker-chip ${examCount === 12 ? 'selected' : ''}" data-en-count="12">⚡ 12 題 (~3分鐘)</button>
        <button class="picker-chip ${examCount === 24 ? 'selected' : ''}" data-en-count="24">📝 24 題 (~6-8分鐘)</button>
        <button class="picker-chip ${examCount === 32 ? 'selected' : ''}" data-en-count="32">🏆 32 題大考卷 (~8-12分鐘)</button>
        <button class="picker-chip ${examCount >= 999 ? 'selected' : ''}" data-en-count="999">👑 全庫總考 (${allPool.length}題)</button>
      </div>

      <div class="clue-actions">
        <span style="font-weight:800;font-size:15px;">測驗方式：</span>
        <button class="picker-chip ${style === 'mixed' ? 'selected' : ''}" data-en-style="mixed">🔀 混合（配圖 ＋ 認字 ＋ 串字 ＋ 互譯）</button>
        <button class="picker-chip ${style === 'en-picture' ? 'selected' : ''}" data-en-style="en-picture">🖼️ 聽音配圖 (4選1)</button>
        <button class="picker-chip ${style === 'en-listen' ? 'selected' : ''}" data-en-style="en-listen">🔎 詞義認字 (4選1)</button>
        <button class="picker-chip ${style === 'en-spell' ? 'selected' : ''}" data-en-style="en-spell">🔤 字母串字</button>
      </div>

      <button id="btn-start-en-review" class="big-action-btn primary">🚀 開始英文大考卷 (${scope === 'custom' ? (state.enReviewConfig.selectedWords.length || '未選') : (scope === 'learned' ? Math.min(targetCount, learnedItems.length) : targetCount)} 題)！</button>
    </div>
  `;

  document.querySelectorAll('.review-scope-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      playPopSfx();
      state.enReviewConfig.scope = btn.dataset.scope;
      renderEnReviewSetup();
    });
  });

  document.querySelectorAll('[data-en-count]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPopSfx();
      state.enReviewConfig.count = Number(btn.dataset.enCount) || 32;
      renderEnReviewSetup();
    });
  });

  document.querySelectorAll('[data-en-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playPopSfx();
      state.enReviewConfig.style = btn.dataset.enStyle;
      renderEnReviewSetup();
    });
  });

  if (scope === 'custom') {
    document.querySelectorAll('#en-review-word-picker .picker-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        playPopSfx();
        const w = chip.dataset.word;
        const idx = state.enReviewConfig.selectedWords.indexOf(w);
        if (idx >= 0) state.enReviewConfig.selectedWords.splice(idx, 1);
        else state.enReviewConfig.selectedWords.push(w);
        chip.classList.toggle('selected');
        document.getElementById('en-picked-count').textContent = String(state.enReviewConfig.selectedWords.length);
      });
    });

    document.getElementById('btn-en-pick-all').addEventListener('click', () => {
      playPopSfx();
      state.enReviewConfig.selectedWords = allPool.map((p) => p.word);
      renderEnReviewSetup();
    });

    document.getElementById('btn-en-pick-clear').addEventListener('click', () => {
      playPopSfx();
      state.enReviewConfig.selectedWords = [];
      renderEnReviewSetup();
    });
  }

  document.getElementById('btn-start-en-review').addEventListener('click', () => {
    let items = [];
    if (scope === 'learned') {
      const weak = shuffle(weakItems);
      const mastered = shuffle(learnedItems.filter((it) => !weak.some((w) => w.word === it.word)));
      items = [...weak, ...mastered].slice(0, targetCount);
    } else if (scope === 'custom') {
      items = state.enReviewConfig.selectedWords.map((w) => findEnglishItem(w));
      if (items.length === 0) {
        playWrongCue();
        return;
      }
    } else {
      items = filterAndOrderByLevel(
        allPool.map((it) => ({ ...it, category: it.category || 'custom' })),
        'all',
        state.enLevel,
        targetCount
      );
    }
    launchEnReviewWithItems(items, state.enReviewConfig.style);
  });
}

function launchEnReviewWithItems(items, style = 'mixed') {
  state.currentMode = 'en-review';
  state.qIndex = 0;
  state.roundWords = [];
  state.reviewResults = [];
  state.examStartedAt = Date.now();
  els.hudModeName.textContent = '📝 英文溫故知新大考卷';

  const ordered = shuffle(items);

  state.questions = ordered.map((item, idx) => {
    let qType = 'en-listen';
    if (style === 'en-picture') qType = 'en-picture';
    else if (style === 'en-spell') qType = 'en-spell';
    else if (style === 'mixed') {
      const r = idx % 4;
      if (r === 0) qType = 'en-picture';
      else if (r === 2) qType = 'en-spell';
      else if (r === 3 && item.zh) qType = 'en-translate';
    }
    return { ...item, _quizType: qType };
  });

  prefetchRoundAudio();
  showScreen('game');
  renderCurrentQuestion();
}

function bindPromptSpeakButton(src) {
  const speakBtn = document.getElementById('btn-speak-question');
  if (speakBtn && src) {
    speakBtn.addEventListener('click', () => playAudioSrc(src));
  }
  if (src) playAudioSrc(src);
}

function appendFeedbackAudioButtons(containerEl, items) {
  if (!containerEl || !Array.isArray(items)) return;
  items.forEach(({ label, src }) => {
    if (!src) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-speak-btn';
    btn.textContent = label;
    btn.addEventListener('click', () => playAudioSrc(src));
    containerEl.appendChild(btn);
  });
}

function appendNextButton() {
  if (document.getElementById('btn-next-question')) return;
  const btn = document.createElement('button');
  btn.id = 'btn-next-question';
  btn.className = 'next-btn';
  const isLast = state.qIndex >= state.questions.length - 1;
  const isReview = state.currentMode === 'review' || state.currentMode === 'en-review';
  btn.textContent = isLast ? (isReview ? '📊 查看測驗成績單！' : '🏆 完成關卡！') : '下一題 ➡️';
  btn.addEventListener('click', () => {
    playPopSfx();
    if (isLast) finishRound();
    else {
      state.qIndex += 1;
      renderCurrentQuestion();
    }
  });
  const row = document.getElementById('feedback-action-row');
  (row || els.gameBoard).appendChild(btn);
}

function finishRound() {
  playWinCue();
  showScreen('complete');
  els.completeMascot.innerHTML = renderBearSVG('cheer');

  const isZhLearn = state.currentMode === 'learn';
  const isEnLearn = state.currentMode === 'en-learn';
  const isLearn = isZhLearn || isEnLearn;
  const isZhReview = state.currentMode === 'review';
  const isEnReview = state.currentMode === 'en-review';
  const isReview = isZhReview || isEnReview;

  els.reviewReportBox.classList.toggle('hidden', !isReview);
  els.btnRetryWeak.classList.add('hidden');
  els.btnGotoPractice.classList.toggle('hidden', !isLearn);
  els.btnGotoQuiz.classList.toggle('hidden', !isLearn);
  els.btnPlayAgain.textContent = isLearn ? '📖 再學另一批字' : '🔄 再玩一局';

  if (isLearn) {
    const items = isZhLearn ? state.sessionLearnedZh : state.sessionLearnedEn;
    const roundSec = state.roundStartedAt > 0 ? Math.max(1, Math.round((Date.now() - state.roundStartedAt) / 1000)) : 0;
    const rMins = Math.floor(roundSec / 60);
    const rSecs = roundSec % 60;
    const rTime = rMins > 0 ? `${rMins} 分 ${rSecs} 秒` : `${rSecs} 秒`;
    els.completeTitle.textContent = `好叻呀！學完今課 ${items.length} 個字詞！📖`;
    els.completeSummary.textContent = `${roundSec > 0 ? `今堂用時 ${rTime}｜` : ''}下一步可以「做練習題」鞏固記憶，或者直接「小測驗」考下自己！`;

    els.btnGotoPractice.onclick = () => {
      if (isZhLearn) startMode('zh-practice', state.sessionLearnedZh);
      else startMode('en-practice', state.sessionLearnedEn);
    };
    els.btnGotoQuiz.onclick = () => {
      if (isZhLearn) launchReviewWithItems(state.sessionLearnedZh, 'mixed');
      else launchEnReviewWithItems(state.sessionLearnedEn, 'mixed');
    };
  } else if (isReview) {
    const total = state.reviewResults.length;
    const passedItems = state.reviewResults.filter((r) => r.passed);
    const weakItems = state.reviewResults.filter((r) => !r.passed);
    const pct = total > 0 ? Math.round((passedItems.length / total) * 100) : 0;
    const elapsedSec = state.examStartedAt > 0 ? Math.max(1, Math.round((Date.now() - state.examStartedAt) / 1000)) : 0;
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    const timeLabel = mins > 0 ? `${mins} 分 ${secs} 秒` : `${secs} 秒`;

    els.completeTitle.textContent = pct === 100 ? '滿分過關！全部學識晒！🏆' : '考卷完成！睇下成績單 📊';
    els.completeSummary.textContent = `今次${isEnReview ? '英文' : '中文'}大考卷一共考咗 ${total} 題，用時 ${timeLabel}，一次答啱 ${passedItems.length} 題（正確率 ${pct}%）！`;

    els.reviewReportBox.innerHTML = `
      <p class="report-score">🎯 成績：${passedItems.length} / ${total} 題答對（${pct}%）${elapsedSec > 0 ? `｜⏱️ 用時：${timeLabel}` : ''}</p>
      <div class="report-columns">
        <div class="report-col">
          <h4>✅ 已掌握字詞 (${passedItems.length})</h4>
          <div class="report-tags">
            ${passedItems.length > 0
              ? passedItems.map((r) => `<span class="mastered-tag">${r.word} ✓</span>`).join('')
              : '<span style="font-size:13px;color:#6c5e52;">繼續加油！</span>'}
          </div>
        </div>
        <div class="report-col">
          <h4>📌 建議再溫習 (${weakItems.length})</h4>
          <div class="report-tags">
            ${weakItems.length > 0
              ? weakItems.map((r) => `<span class="weak-tag">${r.word}</span>`).join('')
              : '<span style="font-size:13px;color:#1c6b42;">全部掌握晒！好犀利！</span>'}
          </div>
        </div>
      </div>
    `;

    if (weakItems.length > 0) {
      els.btnRetryWeak.classList.remove('hidden');
      els.btnRetryWeak.onclick = () => {
        playPopSfx();
        if (isEnReview) launchEnReviewWithItems(weakItems.map((r) => r.item), state.enReviewConfig.style);
        else launchReviewWithItems(weakItems.map((r) => r.item), state.reviewConfig.style);
      };
    }
  } else {
    const roundSec = state.roundStartedAt > 0 ? Math.max(1, Math.round((Date.now() - state.roundStartedAt) / 1000)) : 0;
    const rMins = Math.floor(roundSec / 60);
    const rSecs = roundSec % 60;
    const rTime = rMins > 0 ? `${rMins} 分 ${rSecs} 秒` : `${rSecs} 秒`;
    els.completeTitle.textContent = '好叻呀！過關成功！🎉';
    els.completeSummary.textContent = `你今次練習咗 ${state.roundWords.length} 個字詞${roundSec > 0 ? `（用時 ${rTime}）` : ''}，表現好叻叻呀！`;
  }

  const locked = STICKERS.filter((s) => !state.unlockedStickers.includes(s.id));
  const award = locked.length > 0 ? locked[0] : STICKERS[Math.floor(Math.random() * STICKERS.length)];

  if (!state.unlockedStickers.includes(award.id)) {
    state.unlockedStickers.push(award.id);
    saveProgress();
  }

  els.rewardSticker.textContent = award.emoji;
  els.rewardStickerName.textContent = award.name;

  els.learnedRecap.innerHTML = '';
  state.roundWords.forEach((w) => {
    const chip = document.createElement('span');
    chip.className = 'recap-chip';
    chip.innerHTML = `<span>${w.text}${w.zh ? ` <small style="font-size:14px;color:#6c5e52;">(${w.zh})</small>` : ''}</span>`;
    els.learnedRecap.appendChild(chip);
  });

  launchConfetti();
}

function launchConfetti() {
  els.confettiBurst.innerHTML = '';
  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff9f45', '#c77dff'];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `${Math.random() * 20}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    els.confettiBurst.appendChild(piece);
  }
}

function renderStickerModal() {
  const shelf = document.getElementById('sticker-shelf');
  const wordBox = document.getElementById('word-collection');
  const enWordBox = document.getElementById('en-word-collection');
  const libraryBox = document.getElementById('vocab-library-grid');
  const enLibraryBox = document.getElementById('en-library-grid');

  const pool = getAllVocabPool();
  const enPool = getAllEnglishPool();
  const learnedItems = getLearnedVocabItems();
  const enLearnedItems = getLearnedEnglishItems();

  document.getElementById('sticker-earned-count').textContent = String(state.unlockedStickers.length);
  document.getElementById('sticker-total-count').textContent = String(STICKERS.length);
  document.getElementById('word-earned-count').textContent = String(learnedItems.length);
  document.getElementById('en-word-earned-count').textContent = String(enLearnedItems.length);
  document.getElementById('vocab-library-count').textContent = String(pool.length);
  document.getElementById('en-library-count').textContent = String(enPool.length);

  document.getElementById('btn-quiz-learned-from-book').disabled = learnedItems.length === 0;
  document.getElementById('btn-quiz-en-from-book').disabled = enLearnedItems.length === 0;

  shelf.innerHTML = STICKERS.map((s) => {
    const unlocked = state.unlockedStickers.includes(s.id);
    return `
      <div class="sticker-tile ${unlocked ? '' : 'locked'}">
        <span class="emoji">${unlocked ? s.emoji : '🔒'}</span>
        <span class="name">${unlocked ? s.name : '未解鎖'}</span>
      </div>
    `;
  }).join('');

  if (learnedItems.length === 0) {
    wordBox.innerHTML = '<p style="color:#6c5e52;margin:0;">暫時未有已學中文詞語，先去「識字學堂」上堂啦！</p>';
  } else {
    wordBox.innerHTML = '';
    learnedItems.forEach((item) => {
      const st = state.wordStats[item.word];
      const badge = st && st.mastered
        ? '<span class="mastery-pill ok">✓ 已掌握</span>'
        : '<span class="mastery-pill weak">待考核</span>';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip-btn';
      chip.title = `${item.meaning}（撳下聽讀音）`;
      chip.innerHTML = `<span>🔊 ${item.word}</span>${badge}`;
      chip.addEventListener('click', () => {
        const za = getZhTeachAudio(item.word);
        playAudioSrc(za ? za.hk : getZhQuizAudio(item.word));
      });
      wordBox.appendChild(chip);
    });
  }

  if (enLearnedItems.length === 0) {
    enWordBox.innerHTML = '<p style="color:#6c5e52;margin:0;">暫時未有已學英文生字，先去「英文生字學堂」上堂啦！</p>';
  } else {
    enWordBox.innerHTML = '';
    enLearnedItems.forEach((item) => {
      const st = state.enWordStats[item.word];
      const badge = st && st.mastered
        ? '<span class="mastery-pill ok">✓ Mastered</span>'
        : '<span class="mastery-pill weak">待考核</span>';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip-btn';
      chip.title = '撳下聽英文發音';
      chip.innerHTML = `<span>🔊 ${item.word}${item.zh ? ` <small style="font-size:13px;color:#6c5e52;">(${item.zh})</small>` : ''}</span>${badge}`;
      chip.addEventListener('click', () => {
        const ea = getEnTeachAudio(item.word);
        playAudioSrc(ea ? ea.word : getEnQuizAudio(item.word));
      });
      enWordBox.appendChild(chip);
    });
  }

  libraryBox.innerHTML = '';
  const zhGroups = [...ZH_CATEGORIES.filter((c) => c.id !== 'all'), { id: 'custom', label: '✨ 家長自訂' }];
  zhGroups.forEach((cat) => {
    const items = pool.filter((it) => (it.category || 'custom') === cat.id);
    if (items.length === 0) return;
    const block = document.createElement('div');
    block.className = 'group-section-block';
    block.innerHTML = `<h4 class="group-section-title">${cat.label} (${items.length})</h4>`;
    const grid = document.createElement('div');
    grid.className = 'word-collection';
    items.forEach((item) => {
      const spec = getWordPictureSpec(item.word, false);
      const iconHtml = spec && spec.emoji ? `${spec.emoji} ` : '🖼️ ';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip-btn';
      chip.title = `${item.meaning}（撳下聽讀音）`;
      chip.innerHTML = `<span>${iconHtml}${item.word}</span>`;
      chip.addEventListener('click', () => {
        const za = getZhTeachAudio(item.word);
        playAudioSrc(za ? za.hk : getZhQuizAudio(item.word));
      });
      grid.appendChild(chip);
    });
    block.appendChild(grid);
    libraryBox.appendChild(block);
  });

  enLibraryBox.innerHTML = '';
  const enGroups = [...EN_CATEGORIES.filter((c) => c.id !== 'all'), { id: 'custom', label: '✨ Custom' }];
  enGroups.forEach((cat) => {
    const items = enPool.filter((it) => (it.category || 'custom') === cat.id);
    if (items.length === 0) return;
    const block = document.createElement('div');
    block.className = 'group-section-block';
    block.innerHTML = `<h4 class="group-section-title">${cat.label} (${items.length})</h4>`;
    const grid = document.createElement('div');
    grid.className = 'word-collection';
    items.forEach((item) => {
      const spec = getWordPictureSpec(item.word, true);
      const iconHtml = spec && spec.emoji ? `${spec.emoji} ` : '🖼️ ';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip-btn';
      chip.title = '撳下聽英文發音';
      chip.innerHTML = `<span>${iconHtml}${item.word}${item.zh ? ` <small style="font-size:13px;color:#6c5e52;">(${item.zh})</small>` : ''}</span>`;
      chip.addEventListener('click', () => {
        const ea = getEnTeachAudio(item.word);
        playAudioSrc(ea ? ea.word : getEnQuizAudio(item.word));
      });
      grid.appendChild(chip);
    });
    block.appendChild(grid);
    enLibraryBox.appendChild(block);
  });
}

function renderWardrobeModal() {
  refreshBearAvatars();
  updateTopBarUI();

  const cat = getActiveCat();
  const look = getCatWardrobe(cat.id);
  const fedCount = (state.catFedCounts && state.catFedCounts[cat.id]) || 0;
  const catLabelEl = document.getElementById('feed-cat-target-label');
  if (catLabelEl) {
    catLabelEl.textContent = `目前主角：${cat.name}（已享用 ${fedCount} 份零食）`;
  }

  const snacksGrid = document.getElementById('wardrobe-snacks-grid');
  if (snacksGrid) {
    snacksGrid.innerHTML = CAT_SNACKS.map((snack) => `
      <button class="snack-btn" data-snack="${snack.id}" type="button">
        <span class="snack-emoji">${snack.emoji}</span>
        <div class="snack-meta">
          <strong>${snack.name}</strong>
          <span class="cost-tag">${snack.cost} 🍯 請${cat.name}食</span>
        </div>
      </button>
    `).join('');

    snacksGrid.querySelectorAll('[data-snack]').forEach((btn) => {
      btn.addEventListener('click', () => handleFeedCatSnack(btn.dataset.snack));
    });
  }

  const shop = document.getElementById('wardrobe-shop-grid');
  if (shop) {
    shop.innerHTML = CAT_OUTFITS.map((outfit) => {
      const unlocked = state.unlockedOutfits.includes(outfit.id);
      const equipped = look.outfit === outfit.id;
      const statusLabel = equipped
        ? `✨ ${cat.name}穿著中（撳下除低）`
        : (unlocked ? `👗 免費幫${cat.name}換上` : `解鎖 ${outfit.cost} 🍯`);
      return `
        <button class="shop-item-btn ${unlocked ? 'unlocked' : ''} ${equipped ? 'equipped' : ''}" data-outfit="${outfit.id}" type="button">
          <div class="shop-outfit-preview">
            <svg viewBox="0 0 126 78">${outfit.bodySvg}</svg>
          </div>
          <span class="shop-name">${outfit.name}</span>
          <span class="shop-status">${statusLabel}</span>
        </button>
      `;
    }).join('');

    shop.querySelectorAll('[data-outfit]').forEach((btn) => {
      btn.addEventListener('click', () => handleOutfitClick(btn.dataset.outfit));
    });
  }

  const accGrid = document.getElementById('wardrobe-acc-grid');
  if (accGrid) {
    accGrid.innerHTML = CAT_ACCESSORIES.map((acc) => {
      const unlocked = state.unlockedAccessories.includes(acc.id);
      const equipped = look[acc.slot] === acc.id;
      const statusLabel = equipped
        ? '✨ 戴緊中（撳下除低）'
        : (unlocked ? '🎀 免費配戴' : `解鎖 ${acc.cost} 🍯`);
      return `
        <button class="shop-item-btn ${unlocked ? 'unlocked' : ''} ${equipped ? 'equipped' : ''}" data-acc="${acc.id}" type="button">
          <span class="shop-emoji">${acc.previewEmoji}</span>
          <span class="shop-name">${acc.name}</span>
          <span class="shop-status">${statusLabel}</span>
        </button>
      `;
    }).join('');

    accGrid.querySelectorAll('[data-acc]').forEach((btn) => {
      btn.addEventListener('click', () => handleAccessoryClick(btn.dataset.acc));
    });
  }
}

function handleFeedCatSnack(snackId) {
  const snack = CAT_SNACKS.find((s) => s.id === snackId);
  if (!snack) return;
  const cat = getActiveCat();
  const msgEl = document.getElementById('wardrobe-bear-msg');

  if (state.honey < snack.cost) {
    playTone(330, 0.12, 'sine', 0, 0.08);
    if (msgEl) msgEl.textContent = `仲差 ${snack.cost - state.honey} 🍯 就買到「${snack.emoji} ${snack.name}」俾${cat.name}食喇，加油答題賺蜂蜜！`;
    return;
  }

  state.honey -= snack.cost;
  state.catFedCounts[cat.id] = (state.catFedCounts[cat.id] || 0) + 1;
  saveProgress();
  renderWardrobeModal();
  playSuccessCue();

  const previewBox = document.getElementById('wardrobe-bear-preview');
  if (previewBox) {
    const catWrap = previewBox.querySelector('.cat25-wrap');
    if (catWrap) {
      catWrap.classList.remove('happy-jump');
      void catWrap.offsetWidth;
      catWrap.classList.add('happy-jump');
    }
    ['💖', snack.emoji, '✨'].forEach((symbol, idx) => {
      const h = document.createElement('span');
      h.className = 'heart-burst';
      h.textContent = symbol;
      h.style.left = `${22 + idx * 30}px`;
      h.style.animationDelay = `${idx * 0.1}s`;
      previewBox.appendChild(h);
      setTimeout(() => h.remove(), 1100);
    });
  }

  if (msgEl) {
    msgEl.textContent = `${cat.name}開心地食咗${snack.emoji} ${snack.name}！${snack.reaction}`;
  }
}

function handleOutfitClick(outfitId) {
  const outfit = CAT_OUTFITS.find((o) => o.id === outfitId);
  if (!outfit) return;
  const cat = getActiveCat();
  const look = getCatWardrobe(cat.id);
  const msgEl = document.getElementById('wardrobe-bear-msg');
  const unlocked = state.unlockedOutfits.includes(outfit.id);

  if (!unlocked) {
    if (state.honey < outfit.cost) {
      playTone(330, 0.12, 'sine', 0, 0.08);
      if (msgEl) msgEl.textContent = `仲差 ${outfit.cost - state.honey} 🍯 就買到「${outfit.name}」喇，加油答題賺蜂蜜！`;
      return;
    }
    state.honey -= outfit.cost;
    state.unlockedOutfits.push(outfit.id);
    look.outfit = outfit.id;
    saveProgress();
    playSuccessCue();
    if (msgEl) msgEl.textContent = `🎉 成功解鎖「${outfit.name}」！${cat.name}着起即刻變身全場焦點（其他兩隻貓都可以免費着架）！`;
  } else {
    const isEquipped = look.outfit === outfit.id;
    look.outfit = isEquipped ? null : outfit.id;
    saveProgress();
    playPopSfx();
    if (msgEl) msgEl.textContent = isEquipped ? `已幫${cat.name}換返便服啦！` : `✨ ${cat.name}換上咗「${outfit.name}」，快啲去貓貓樂園展示下啦！`;
  }
  renderWardrobeModal();
}

function handleAccessoryClick(accId) {
  const acc = CAT_ACCESSORIES.find((a) => a.id === accId);
  if (!acc) return;
  const cat = getActiveCat();
  const look = getCatWardrobe(cat.id);
  const msgEl = document.getElementById('wardrobe-bear-msg');
  const unlocked = state.unlockedAccessories.includes(acc.id);

  if (!unlocked) {
    if (state.honey < acc.cost) {
      playTone(330, 0.12, 'sine', 0, 0.08);
      if (msgEl) msgEl.textContent = `仲差 ${acc.cost - state.honey} 🍯 就買到「${acc.name}」喇，加油答題賺蜂蜜！`;
      return;
    }
    state.honey -= acc.cost;
    state.unlockedAccessories.push(acc.id);
    look[acc.slot] = acc.id;
    saveProgress();
    playSuccessCue();
    if (msgEl) msgEl.textContent = `🎉 成功解鎖！${cat.name}戴咗「${acc.previewEmoji} ${acc.name}」，係咪好型好得意呢！`;
  } else {
    const isEquipped = look[acc.slot] === acc.id;
    look[acc.slot] = isEquipped ? null : acc.id;
    saveProgress();
    playPopSfx();
    if (msgEl) msgEl.textContent = isEquipped ? `已幫${cat.name}除低「${acc.name}」啦！` : `✨ 幫${cat.name}戴上「${acc.previewEmoji} ${acc.name}」啦！`;
  }
  renderWardrobeModal();
}

const BEHAVIOR_LABELS = {
  walk: '周圍散步探索中',
  chase: '鬥快追逐玩具中！',
  idle: '四周張望發呆中',
  nap: '趴喺軟綿綿貓窩甜甜瞓覺中 💤',
  groom: '乖巧舔毛梳洗中',
  bliss: '踩踩貓窩搵好位瞓覺中 🛏️',
  belly: '躺低露出軟綿綿肚腩任摸中 🥰',
  hop: '飛撲逗貓棒彈起玩耍！',
  social: '兩隻貓咪開心打招呼互動中 💕'
};

const playroomSim = {
  rafId: null,
  lastTs: 0,
  toyMode: 'free', // free | laser | wand | yarn | bed
  lightsOff: false,
  socialCooldown: 4,
  pointerX: 460,
  pointerY: 255,
  pointerActive: false,
  yarn: null,
  bed: null,
  laserWinner: null,
  lastLaserDot: { x: 460, y: 255 },
  actors: {},
  arenaBoundOnce: false
};

function getArenaBounds() {
  const arena = document.getElementById('playroom-arena');
  const w = arena ? arena.clientWidth : 900;
  const h = arena ? arena.clientHeight : 368;
  return {
    w,
    h,
    minX: Math.max(54, w * 0.10),
    maxX: Math.min(w - 54, w * 0.90),
    minY: Math.max(175, h * 0.49),
    maxY: Math.max(210, h * 0.91)
  };
}

function initPlayroomActors() {
  const b = getArenaBounds();
  const initialSpots = {
    captain: { x: b.w * 0.27, y: b.h * 0.72, speed: 60, facing: 1, behavior: 'walk' },
    cousin_sis: { x: b.w * 0.52, y: b.h * 0.65, speed: 74, facing: -1, behavior: 'groom' },
    cousin_bro: { x: b.w * 0.75, y: b.h * 0.78, speed: 96, facing: -1, behavior: 'walk' }
  };
  CATS.forEach((cat) => {
    if (!playroomSim.actors[cat.id]) {
      const sp = initialSpots[cat.id] || { x: b.w * 0.5, y: b.h * 0.72, speed: 70, facing: 1, behavior: 'walk' };
      playroomSim.actors[cat.id] = {
        id: cat.id,
        x: sp.x,
        y: sp.y,
        z: 0,
        vz: 0,
        targetX: sp.x + (cat.id === 'captain' ? 95 : -95),
        targetY: sp.y + 12,
        facing: sp.facing,
        speed: sp.speed,
        behavior: sp.behavior,
        timer: 2.2 + Math.random() * 2,
        stridePhase: Math.random() * Math.PI * 2,
        bubbleTimer: 0,
        bubbleText: '',
        visualMood: sp.behavior === 'nap' ? 'nap' : (sp.behavior === 'groom' ? 'groom' : 'happy'),
        hopCooldown: 0
      };
    }
  });
}

function createPlayroomActorsDOM() {
  const layer = document.getElementById('playroom-actors-layer');
  if (!layer) return;
  layer.innerHTML = '';

  CATS.forEach((cat) => {
    const actor = playroomSim.actors[cat.id];
    const el = document.createElement('div');
    el.className = `roaming-cat ${cat.id === state.activeCat ? 'selected' : ''}`;
    el.dataset.playCat = cat.id;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', `同${cat.name}互動`);
    el.innerHTML = `
      <div class="roaming-cat-scaler">
        <div class="roaming-cat-bubble" id="roam-bubble-${cat.id}"></div>
        <div class="roaming-cat-flip">
          <div class="roaming-cat-figure">${renderFullCatFigure(cat.id, actor.visualMood, { noFloat: true })}</div>
        </div>
        <div class="roaming-cat-tag" id="roam-tag-${cat.id}"></div>
      </div>
    `;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      handlePetPlayroomCat(cat.id, e);
    });
    el.addEventListener('pointermove', (e) => {
      if (actor.behavior === 'belly') {
        handleBellyRubMotion(cat.id, e);
      }
    });
    layer.appendChild(el);
    actor.el = el;
  });

  syncPlayroomActorsAppearance();
}

function syncPlayroomActorsAppearance() {
  CATS.forEach((cat) => {
    const actor = playroomSim.actors[cat.id];
    if (!actor || !actor.el) return;
    actor.el.classList.toggle('selected', cat.id === state.activeCat);
    const figBox = actor.el.querySelector('.roaming-cat-figure');
    if (figBox) {
      figBox.innerHTML = renderFullCatFigure(cat.id, actor.visualMood, { noFloat: true });
    }
    const tag = document.getElementById(`roam-tag-${cat.id}`);
    if (tag) {
      const look = getCatWardrobe(cat.id);
      const outfit = look.outfit ? CAT_OUTFITS.find((o) => o.id === look.outfit) : null;
      tag.textContent = outfit ? `${cat.name}·${outfit.shortName || outfit.name}` : cat.name;
    }
  });
}

function setActorMood(actor, newMood) {
  if (actor.visualMood === newMood) return;
  actor.visualMood = newMood;
  if (actor.id === state.activeCat) renderPlayroomFocusDockStatus();
  if (!actor.el) return;
  const cat = CATS.find((c) => c.id === actor.id);
  const figBox = actor.el.querySelector('.roaming-cat-figure');
  if (cat && figBox) {
    figBox.innerHTML = renderFullCatFigure(cat.id, newMood, { noFloat: true });
  }
}

function showActorBubble(actor, text, duration = 2.6) {
  actor.bubbleText = text;
  actor.bubbleTimer = duration;
  document.querySelectorAll('.roaming-cat-bubble').forEach((el) => el.classList.remove('is-primary'));
  const b = document.getElementById(`roam-bubble-${actor.id}`);
  if (b) {
    b.textContent = text;
    b.classList.add('visible', 'is-primary');
  }
}

const WISH_DAILY_TARGET = 5;
const WISH_REWARD_HONEY = 2;
let lastWishTickAt = 0;

function getTodayWishKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function ensureTodayWishState() {
  const today = getTodayWishKey();
  if (!state.dailyWish || state.dailyWish.date !== today) {
    state.dailyWish = { date: today, count: 0, claimed: false };
    saveProgress();
  }
  return state.dailyWish;
}

function renderPlayroomWishBar() {
  const wish = ensureTodayWishState();
  const bar = document.getElementById('playroom-wish-bar');
  const titleEl = document.getElementById('wish-title');
  const pillEl = document.getElementById('wish-count-pill');
  const fillEl = document.getElementById('wish-fill');
  if (!bar || !titleEl || !pillEl || !fillEl) return;

  const capped = Math.min(WISH_DAILY_TARGET, wish.count);
  const pct = Math.round((capped / WISH_DAILY_TARGET) * 100);
  fillEl.style.width = `${pct}%`;

  if (wish.claimed) {
    bar.classList.add('is-done');
    titleEl.textContent = `🎉 今日貓貓心願達成！已領取貓貓回贈 +${WISH_REWARD_HONEY} 🍯`;
    pillEl.textContent = `今日完成 ${WISH_DAILY_TARGET}/${WISH_DAILY_TARGET}`;
  } else {
    bar.classList.remove('is-done');
    titleEl.textContent = `💖 今日陪玩親密度：摸摸或玩玩具滿 ${WISH_DAILY_TARGET} 次送 +${WISH_REWARD_HONEY} 🍯`;
    pillEl.textContent = `${capped} / ${WISH_DAILY_TARGET}`;
  }
}

function recordPlayroomWishInteraction(anchorEl = null) {
  const now = Date.now();
  if (now - lastWishTickAt < 700) return;
  lastWishTickAt = now;

  const wish = ensureTodayWishState();
  if (wish.claimed && wish.count >= WISH_DAILY_TARGET) {
    renderPlayroomWishBar();
    return;
  }

  wish.count = Math.min(WISH_DAILY_TARGET, wish.count + 1);
  if (wish.count >= WISH_DAILY_TARGET && !wish.claimed) {
    wish.claimed = true;
    saveProgress();
    renderPlayroomWishBar();
    awardHoney(WISH_REWARD_HONEY, anchorEl || document.getElementById('wish-count-pill'));
    playTone(587.33, 0.1, 'triangle', 0, 0.1);
    playTone(783.99, 0.14, 'triangle', 0.09, 0.1);
    const logEl = document.getElementById('playroom-activity-log');
    if (logEl) logEl.textContent = `🎉 達成今日陪玩心願！貓貓開心送你 +${WISH_REWARD_HONEY} 🍯 獎勵！`;
  } else {
    saveProgress();
    renderPlayroomWishBar();
  }
}

function spawnFloorRipple(x, y, emoji = '🐾') {
  const layer = document.getElementById('playroom-effects-layer');
  if (!layer) return;
  const r = document.createElement('div');
  r.className = 'floor-ripple';
  r.textContent = emoji;
  r.style.left = `${x}px`;
  r.style.top = `${y}px`;
  layer.appendChild(r);
  setTimeout(() => r.remove(), 900);
}

function spawnActorHearts(actor, symbols = ['💖', '💕', '🐾']) {
  if (!actor.el) return;
  symbols.forEach((sym, i) => {
    const h = document.createElement('span');
    h.className = 'heart-burst';
    h.textContent = sym;
    h.style.left = `${36 + i * 24}px`;
    h.style.top = `${-12 - actor.z * 0.4}px`;
    h.style.animationDelay = `${i * 0.08}s`;
    actor.el.appendChild(h);
    setTimeout(() => h.remove(), 1100);
  });
}

function pickNextCatBehavior(actor) {
  const b = getArenaBounds();
  const r = Math.random();
  if (actor.id === 'captain') {
    if (r < 0.28) {
      actor.behavior = 'nap';
      actor.timer = 4.2 + Math.random() * 2.5;
      setActorMood(actor, 'nap');
      showActorBubble(actor, '呼嚕…隊長眯一陣先 💤', 2.2);
    } else if (r < 0.48) {
      actor.behavior = 'groom';
      actor.timer = 2.6 + Math.random() * 1.6;
      setActorMood(actor, 'groom');
    } else if (r < 0.64) {
      actor.behavior = 'idle';
      actor.timer = 1.6 + Math.random() * 1.5;
      setActorMood(actor, 'happy');
    } else {
      actor.behavior = 'walk';
      actor.targetX = b.minX + Math.random() * (b.maxX - b.minX);
      actor.targetY = b.minY + Math.random() * (b.maxY - b.minY);
      actor.timer = 5;
      setActorMood(actor, 'happy');
    }
  } else if (actor.id === 'cousin_sis') {
    if (r < 0.26) {
      actor.behavior = 'groom';
      actor.timer = 2.8 + Math.random() * 1.6;
      setActorMood(actor, 'groom');
      showActorBubble(actor, '舔舔靚毛～ 🌸', 2);
    } else if (r < 0.40) {
      actor.behavior = 'nap';
      actor.timer = 3.2 + Math.random() * 2;
      setActorMood(actor, 'nap');
    } else if (r < 0.56) {
      actor.behavior = 'idle';
      actor.timer = 1.6 + Math.random() * 1.4;
      setActorMood(actor, 'happy');
    } else {
      actor.behavior = 'walk';
      actor.targetX = b.minX + Math.random() * (b.maxX - b.minX);
      actor.targetY = b.minY + Math.random() * (b.maxY - b.minY);
      actor.timer = 4.5;
      setActorMood(actor, 'happy');
    }
  } else {
    // cousin_bro is playful and restless
    if (r < 0.18) {
      actor.behavior = 'walk';
      actor.targetX = b.minX + Math.random() * (b.maxX - b.minX);
      actor.targetY = b.minY + Math.random() * (b.maxY - b.minY);
      actor.timer = 2.6;
      setActorMood(actor, 'excited');
      showActorBubble(actor, '喵！表弟圍住房間巡邏啦！🐾', 1.8);
    } else if (r < 0.30) {
      actor.behavior = 'groom';
      actor.timer = 2.0 + Math.random() * 1.2;
      setActorMood(actor, 'groom');
    } else if (r < 0.42) {
      actor.behavior = 'idle';
      actor.timer = 1.2 + Math.random() * 1.2;
      setActorMood(actor, 'happy');
    } else {
      actor.behavior = 'walk';
      actor.targetX = b.minX + Math.random() * (b.maxX - b.minX);
      actor.targetY = b.minY + Math.random() * (b.maxY - b.minY);
      actor.timer = 4.2;
      setActorMood(actor, 'happy');
    }
  }
  renderPlayroomFocusDockStatus();
}

function setPlayroomToyMode(toyId) {
  playroomSim.toyMode = toyId;
  const arena = document.getElementById('playroom-arena');
  const pointerProp = document.getElementById('playroom-pointer-prop');
  const effectsLayer = document.getElementById('playroom-effects-layer');
  const actorsLayer = document.getElementById('playroom-actors-layer');
  const logEl = document.getElementById('playroom-activity-log');
  const b = getArenaBounds();

  document.querySelectorAll('.toy-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.toy === toyId);
  });

  if (arena) {
    arena.classList.remove('toy-laser', 'toy-wand', 'toy-yarn', 'toy-bed', 'toy-free');
    arena.classList.add(`toy-${toyId}`);
  }

  // Clear old yarn / bed props when switching away
  [effectsLayer, actorsLayer].forEach((layer) => {
    if (layer) layer.querySelectorAll('.physics-yarn-ball, .cat-bed-prop').forEach((n) => n.remove());
  });
  playroomSim.yarn = null;
  playroomSim.bed = null;
  playroomSim.laserWinner = null;
  Object.values(playroomSim.actors).forEach((actor) => {
    actor.bedSettledTime = 0;
    actor.bedNapped = false;
    actor.laserSprint = 1.85 + Math.random() * 0.72;
    if ((toyId === 'laser' || toyId === 'wand') && actor.behavior === 'belly') {
      actor.behavior = 'chase';
      setActorMood(actor, 'excited');
    }
  });

  if (pointerProp) {
    if (toyId === 'laser') {
      pointerProp.innerHTML = '<div class="pointer-laser-dot"></div>';
      pointerProp.classList.remove('hidden');
      playroomSim.pointerX = b.w * 0.5;
      playroomSim.pointerY = b.h * 0.72;
      playroomSim.lastLaserDot = { x: playroomSim.pointerX, y: playroomSim.pointerY };
      playroomSim.pointerActive = true;
    } else if (toyId === 'wand') {
      pointerProp.innerHTML = '<div class="pointer-wand-prop">🪶</div>';
      pointerProp.classList.remove('hidden');
      playroomSim.pointerX = b.w * 0.5;
      playroomSim.pointerY = b.h * 0.62;
      playroomSim.pointerActive = true;
    } else {
      pointerProp.classList.add('hidden');
      pointerProp.innerHTML = '';
      playroomSim.pointerActive = false;
    }
  }

  if (toyId === 'yarn' && effectsLayer) {
    const yarnEl = document.createElement('div');
    yarnEl.className = 'physics-yarn-ball';
    yarnEl.textContent = '🧶';
    effectsLayer.appendChild(yarnEl);
    playroomSim.yarn = {
      x: b.w * 0.48,
      y: b.h * 0.72,
      vx: 190 * (Math.random() < 0.5 ? 1 : -1),
      vy: 65,
      rot: 0,
      el: yarnEl
    };
  } else if (toyId === 'bed' && (effectsLayer || actorsLayer)) {
    const cx = b.w * 0.5;
    const cy = Math.min(b.maxY - 6, Math.max(b.minY + 46, b.h * 0.77));
    const bedEl = document.createElement('div');
    bedEl.className = 'cat-bed-prop';
    bedEl.innerHTML = '<div class="cat-bed-inner"></div><span class="cat-bed-tag">🛏️ 軟綿綿貓窩</span>';
    bedEl.style.left = `${cx}px`;
    bedEl.style.top = `${cy}px`;
    (effectsLayer || actorsLayer).appendChild(bedEl);
    playroomSim.bed = { x: cx, y: cy, el: bedEl };
  }

  const logMessages = {
    free: '💡 點擊貓貓會躺地上露出肚腩畀你摸；點地板空地會呼喚最近嘅貓貓行過嚟！',
    laser: '🔴 移動滑鼠或手指郁動紅點，三隻貓貓即刻無固定位置鬥快搶先撲中！',
    wand: '🪶 喺貓貓附近郁動逗貓棒，佢哋就會即時跳起撲羽毛！（只有逗貓棒會令貓跳起）',
    yarn: '🧶 毛線球喺地板碌緊啦！貓貓會追過去拍佢，點擊地板都可以丟去新方向！',
    bed: '🛏️ 放好軟綿綿貓窩喇！三寶會行上去窩入面趴低瞓覺，點地板可以搬動貓窩位置！'
  };
  if (logEl && logMessages[toyId]) logEl.textContent = logMessages[toyId];

  playTone(523.25, 0.08, 'triangle', 0, 0.08);
  playTone(659.25, 0.09, 'triangle', 0.07, 0.07);
  if (toyId !== 'free') {
    recordPlayroomWishInteraction(document.querySelector(`.toy-btn[data-toy="${toyId}"]`));
  }
}

function syncPlayroomLightsUI() {
  const arena = document.getElementById('playroom-arena');
  const btn = document.getElementById('btn-playroom-lights');
  if (arena) arena.classList.toggle('is-night', playroomSim.lightsOff);
  if (btn) {
    btn.classList.toggle('is-night', playroomSim.lightsOff);
    btn.textContent = playroomSim.lightsOff ? '☀️ 開燈醒神' : '🌙 關燈瞓覺';
  }
}

function setPlayroomLights(off) {
  playroomSim.lightsOff = Boolean(off);
  syncPlayroomLightsUI();
  const logEl = document.getElementById('playroom-activity-log');
  const activeCat = getActiveCat();
  const activeActor = playroomSim.actors[state.activeCat];

  if (playroomSim.lightsOff) {
    if (playroomSim.toyMode !== 'bed') {
      setPlayroomToyMode('bed');
    }
    if (activeActor) {
      showActorBubble(activeActor, '晚安呀小主人！關燈齊齊瞓覺覺…Zzz 🌙💤', 3.4);
    }
    if (logEl) {
      logEl.textContent = '🌙 已關燈！夜燈照住軟綿綿貓窩，三寶安心入睡中 💤';
    }
    playTone(392, 0.14, 'sine', 0, 0.06);
    playTone(329.63, 0.18, 'sine', 0.12, 0.05);
    recordPlayroomWishInteraction(document.getElementById('btn-playroom-lights'));
  } else {
    if (playroomSim.toyMode === 'bed') {
      setPlayroomToyMode('free');
    }
    Object.values(playroomSim.actors).forEach((actor) => {
      if (actor.behavior === 'nap' || actor.behavior === 'bliss') {
        actor.behavior = 'idle';
        actor.timer = 1.6;
        setActorMood(actor, 'happy');
      }
    });
    if (activeActor) {
      showActorBubble(activeActor, '☀️ 開燈啦！我哋瞓飽精靈晒！', 2.8);
      spawnActorHearts(activeActor, ['☀️', '✨']);
    }
    if (logEl) {
      logEl.textContent = `☀️ 已開燈！${activeCat.name} 同屋企貓咪醒神起身繼續玩耍！`;
    }
    playTone(523.25, 0.09, 'triangle', 0, 0.07);
    playTone(659.25, 0.11, 'triangle', 0.08, 0.07);
  }
  renderPlayroomFocusDockStatus();
}

function triggerCatSocialEasterEgg(actorA, actorB) {
  const metaA = CATS.find((c) => c.id === actorA.id) || { id: actorA.id, name: actorA.id };
  const metaB = CATS.find((c) => c.id === actorB.id) || { id: actorB.id, name: actorB.id };
  const outfitA = getCatWardrobe(actorA.id).outfit;
  const outfitB = getCatWardrobe(actorB.id).outfit;
  const outfitInfoA = outfitA ? CAT_OUTFITS.find((o) => o.id === outfitA) : null;
  const outfitInfoB = outfitB ? CAT_OUTFITS.find((o) => o.id === outfitB) : null;

  const eggs = [
    {
      msgA: `聞下${metaB.name}鼻仔~ 💕`,
      msgB: 'hehe 好痕呀！💕',
      moodA: 'happy',
      moodB: 'excited',
      log: '偷偷互相聞鼻仔打招呼！💕'
    },
    {
      msgA: `幫${metaB.name}舔靚啲毛毛~ ✨`,
      msgB: '好舒服呀多謝你！🐾',
      moodA: 'groom',
      moodB: 'bliss',
      log: '互相舔毛梳洗，感情超好！✨'
    },
    {
      msgA: '你今日最想食咩零食？🐟',
      msgB: '小魚乾同肉泥我都想食！！😋',
      moodA: 'happy',
      moodB: 'excited',
      log: '秘密傾緊今日最想食嘅零食！🐟'
    }
  ];

  if (actorA.id === 'cousin_bro' || actorB.id === 'cousin_bro') {
    const broIsA = actorA.id === 'cousin_bro';
    eggs.push({
      msgA: broIsA ? '一陣鬥快跑贏唔贏到我？⚡' : '唔好跑太快撞親呀！🐾',
      msgB: broIsA ? '你唔好跑太快呀！🐾' : '我跑得超快㗎！⚡',
      moodA: broIsA ? 'excited' : 'happy',
      moodB: broIsA ? 'happy' : 'excited',
      log: '發出可愛小短跑挑戰！⚡'
    });
  }

  if (outfitInfoB) {
    eggs.push({
      msgA: `${metaB.name}件「${outfitInfoB.name}」好靚！👗`,
      msgB: '多謝誇獎！小主人幫我揀㗎 ✨',
      moodA: 'happy',
      moodB: 'bliss',
      log: `讚美緊新衫「${outfitInfoB.name}」！👗`
    });
  } else if (outfitInfoA) {
    eggs.push({
      msgA: '小主人幫我著咗新衫呀！✨',
      msgB: `好有型呀「${outfitInfoA.name}」！👗`,
      moodA: 'bliss',
      moodB: 'happy',
      log: `一齊欣賞「${outfitInfoA.name}」造型！👗`
    });
  }

  const pick = eggs[Math.floor(Math.random() * eggs.length)];
  actorA.behavior = 'social';
  actorB.behavior = 'social';
  actorA.timer = 2.9;
  actorB.timer = 2.9;
  actorA.facing = actorB.x >= actorA.x ? 1 : -1;
  actorB.facing = -actorA.facing;
  setActorMood(actorA, pick.moodA);
  setActorMood(actorB, pick.moodB);

  spawnFloorRipple((actorA.x + actorB.x) / 2, (actorA.y + actorB.y) / 2 - 22, '💕');
  spawnActorHearts(actorA, ['💕', '✨']);
  spawnActorHearts(actorB, ['💕', '🐾']);
  showActorBubble(actorA, pick.msgA, 2.7);
  setTimeout(() => {
    if (playroomSim.rafId && actorB.behavior === 'social') {
      showActorBubble(actorB, pick.msgB, 2.4);
    }
  }, 520);

  playTone(587.33, 0.07, 'sine', 0, 0.05);
  playTone(739.99, 0.08, 'sine', 0.07, 0.05);
  const logEl = document.getElementById('playroom-activity-log');
  if (logEl) {
    logEl.textContent = `✨ 互動彩蛋：${metaA.name} 同 ${metaB.name} ${pick.log}`;
  }
  playroomSim.socialCooldown = 9.5;
}

function bindPlayroomArenaEvents() {
  if (playroomSim.arenaBoundOnce) return;
  const arena = document.getElementById('playroom-arena');
  if (!arena) return;
  playroomSim.arenaBoundOnce = true;

  const updatePointer = (e) => {
    const rect = arena.getBoundingClientRect();
    const b = getArenaBounds();
    const px = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left));
    const py = Math.max(85, Math.min(rect.height - 20, e.clientY - rect.top));
    playroomSim.pointerX = px;
    playroomSim.pointerY = Math.max(b.minY - 35, py);
    playroomSim.pointerActive = true;
    if (playroomSim.toyMode === 'laser' && playroomSim.lastLaserDot) {
      if (Math.hypot(px - playroomSim.lastLaserDot.x, playroomSim.pointerY - playroomSim.lastLaserDot.y) > 28) {
        playroomSim.laserWinner = null;
        playroomSim.lastLaserDot = { x: px, y: playroomSim.pointerY };
        Object.values(playroomSim.actors).forEach((actor) => {
          actor.laserSprint = 1.85 + Math.random() * 0.72;
        });
      }
    }
  };

  arena.addEventListener('pointermove', updatePointer);
  arena.addEventListener('pointerdown', (e) => {
    updatePointer(e);
    const b = getArenaBounds();
    const fx = Math.max(b.minX, Math.min(b.maxX, playroomSim.pointerX));
    const fy = Math.max(b.minY, Math.min(b.maxY, playroomSim.pointerY));

    if (playroomSim.toyMode === 'free') {
      spawnFloorRipple(fx, fy, '🐾');
      playPopSfx();
      // Call the two closest cats over to investigate
      const sorted = Object.values(playroomSim.actors).sort(
        (a, c) => Math.hypot(a.x - fx, a.y - fy) - Math.hypot(c.x - fx, c.y - fy)
      );
      sorted.slice(0, 2).forEach((actor, idx) => {
        actor.behavior = 'walk';
        actor.targetX = Math.max(b.minX, Math.min(b.maxX, fx + (idx === 0 ? -24 : 38)));
        actor.targetY = Math.max(b.minY, Math.min(b.maxY, fy + (idx === 0 ? 4 : 12)));
        actor.timer = 5;
        setActorMood(actor, 'excited');
        if (idx === 0) showActorBubble(actor, '嚟緊喇～喵！🐾', 1.8);
      });
      const logEl = document.getElementById('playroom-activity-log');
      if (logEl) logEl.textContent = '🐾 你輕敲地板呼喚貓貓，佢哋即刻走過嚟睇下有咩玩！';
      recordPlayroomWishInteraction(arena);
    } else if (playroomSim.toyMode === 'yarn' && playroomSim.yarn) {
      const dx = fx - playroomSim.yarn.x;
      const dy = fy - playroomSim.yarn.y;
      const dist = Math.hypot(dx, dy) || 1;
      playroomSim.yarn.vx = (dx / dist) * 260;
      playroomSim.yarn.vy = (dy / dist) * 140;
      spawnFloorRipple(fx, fy, '🧶');
      playPopSfx();
      recordPlayroomWishInteraction(arena);
    } else if (playroomSim.toyMode === 'bed' && playroomSim.bed) {
      const cx = Math.max(b.minX + 86, Math.min(b.maxX - 86, fx));
      const cy = Math.max(b.minY + 34, Math.min(b.maxY - 6, fy));
      playroomSim.bed.x = cx;
      playroomSim.bed.y = cy;
      playroomSim.bed.el.style.left = `${cx}px`;
      playroomSim.bed.el.style.top = `${cy}px`;
      Object.values(playroomSim.actors).forEach((actor) => {
        actor.bedSettledTime = 0;
        actor.bedNapped = false;
      });
      spawnFloorRipple(cx, cy, '🛏️');
      recordPlayroomWishInteraction(arena);
    } else if (playroomSim.toyMode === 'wand') {
      spawnFloorRipple(fx, fy, '🪶');
      Object.values(playroomSim.actors).forEach((actor) => {
        if (Math.hypot(actor.x - fx, actor.y - fy) < 150 && actor.z === 0) {
          actor.vz = 240;
          setActorMood(actor, 'excited');
        }
      });
      recordPlayroomWishInteraction(arena);
    } else if (playroomSim.toyMode === 'laser') {
      spawnFloorRipple(fx, fy, '🔴');
      playroomSim.laserWinner = null;
      playroomSim.lastLaserDot = { x: fx, y: fy };
      Object.values(playroomSim.actors).forEach((actor) => {
        actor.laserSprint = 1.85 + Math.random() * 0.72;
      });
      recordPlayroomWishInteraction(arena);
    }
  });
}

function updatePlayroomFrame(ts) {
  if (!playroomSim.rafId) return;
  if (!playroomSim.lastTs) playroomSim.lastTs = ts;
  const dt = Math.min(0.05, (ts - playroomSim.lastTs) / 1000);
  playroomSim.lastTs = ts;

  const b = getArenaBounds();
  const pointerProp = document.getElementById('playroom-pointer-prop');
  if (pointerProp && !pointerProp.classList.contains('hidden')) {
    pointerProp.style.transform = `translate3d(${playroomSim.pointerX}px, ${playroomSim.pointerY}px, 0)`;
  }

  // Update Yarn Ball physics
  if (playroomSim.toyMode === 'yarn' && playroomSim.yarn) {
    const y = playroomSim.yarn;
    y.x += y.vx * dt;
    y.y += y.vy * dt;
    y.vx *= Math.pow(0.62, dt);
    y.vy *= Math.pow(0.62, dt);
    y.rot += (y.vx * 1.4) * dt;
    if (y.x < b.minX) { y.x = b.minX; y.vx = Math.abs(y.vx) * 0.85; }
    if (y.x > b.maxX) { y.x = b.maxX; y.vx = -Math.abs(y.vx) * 0.85; }
    if (y.y < b.minY) { y.y = b.minY; y.vy = Math.abs(y.vy) * 0.85; }
    if (y.y > b.maxY) { y.y = b.maxY; y.vy = -Math.abs(y.vy) * 0.85; }
    y.el.style.transform = `translate3d(${y.x}px, ${y.y}px, 0) rotate(${y.rot}deg)`;
    y.el.style.zIndex = String(18 + Math.round(y.y));
  }

  const actorList = Object.values(playroomSim.actors);
  if (playroomSim.socialCooldown > 0) {
    playroomSim.socialCooldown = Math.max(0, playroomSim.socialCooldown - dt);
  }
  if (playroomSim.toyMode === 'free' && !playroomSim.lightsOff && playroomSim.socialCooldown <= 0) {
    for (let i = 0; i < actorList.length; i += 1) {
      let triggered = false;
      for (let j = i + 1; j < actorList.length; j += 1) {
        const a = actorList[i];
        const c = actorList[j];
        const busyStates = ['belly', 'nap', 'bliss', 'social', 'chase'];
        if (busyStates.includes(a.behavior) || busyStates.includes(c.behavior)) continue;
        if (Math.hypot(a.x - c.x, a.y - c.y) < 114) {
          triggerCatSocialEasterEgg(a, c);
          triggered = true;
          break;
        }
      }
      if (triggered) break;
    }
  }

  actorList.forEach((actor, idx) => {
    // Bubble fade timer
    if (actor.bubbleTimer > 0) {
      actor.bubbleTimer -= dt;
      if (actor.bubbleTimer <= 0) {
        const bEl = document.getElementById(`roam-bubble-${actor.id}`);
        if (bEl) bEl.classList.remove('visible', 'is-primary');
      }
    }

    if (actor.hopCooldown > 0) actor.hopCooldown -= dt;

    // Override targets in active toy modes
    let chaseSpeedMult = 1;
    if (actor.behavior === 'belly' && playroomSim.toyMode !== 'wand' && playroomSim.toyMode !== 'laser') {
      actor.timer -= dt;
      if (actor.timer <= 0) {
        pickNextCatBehavior(actor);
      }
    } else if (playroomSim.toyMode === 'laser') {
      const dotX = Math.max(b.minX, Math.min(b.maxX, playroomSim.pointerX));
      const dotY = Math.max(b.minY, Math.min(b.maxY, playroomSim.pointerY));
      const distToDot = Math.hypot(dotX - actor.x, dotY - actor.y);
      const isWinner = playroomSim.laserWinner === actor.id;
      const arriveRadius = (!playroomSim.laserWinner || isWinner) ? 18 : 38;
      if (distToDot <= 24 && !playroomSim.laserWinner) {
        playroomSim.laserWinner = actor.id;
        spawnFloorRipple(dotX, dotY, '🏆');
        playTone(880, 0.08, 'triangle', 0, 0.06);
        const catMeta = CATS.find((c) => c.id === actor.id);
        showActorBubble(actor, `${catMeta ? catMeta.name : '我'}搶先捉到紅點啦！🏆`, 1.7);
      }
      if (distToDot > arriveRadius) {
        actor.targetX = dotX;
        actor.targetY = dotY;
        actor.behavior = 'chase';
      } else {
        actor.behavior = 'idle';
        if (Math.abs(dotX - actor.x) > 10) {
          actor.facing = dotX >= actor.x ? 1 : -1;
        }
      }
      chaseSpeedMult = actor.laserSprint || (actor.id === 'cousin_bro' ? 2.3 : actor.id === 'cousin_sis' ? 2.05 : 1.85);
      setActorMood(actor, 'excited');
    } else if (playroomSim.toyMode === 'wand') {
      const offsets = [{ dx: -88, dy: 26 }, { dx: 88, dy: 24 }, { dx: 0, dy: 44 }];
      const off = offsets[idx] || { dx: 0, dy: 34 };
      const tx = Math.max(b.minX, Math.min(b.maxX, playroomSim.pointerX + off.dx));
      const ty = Math.max(b.minY, Math.min(b.maxY, playroomSim.pointerY + off.dy));
      actor.targetX = tx;
      actor.targetY = ty;
      const dist = Math.hypot(tx - actor.x, ty - actor.y);
      if (dist < 66 && actor.z === 0 && actor.hopCooldown <= 0) {
        actor.vz = 235 + Math.random() * 45;
        actor.hopCooldown = 0.85 + Math.random() * 0.45;
        showActorBubble(actor, actor.id === 'cousin_bro' ? '捉到羽毛！⚡' : '跳高抓抓！🪶', 1.4);
      }
      actor.behavior = dist > 32 ? 'chase' : 'idle';
      chaseSpeedMult = 1.45;
      setActorMood(actor, 'excited');
    } else if (playroomSim.toyMode === 'yarn' && playroomSim.yarn) {
      const yBall = playroomSim.yarn;
      actor.targetX = yBall.x;
      actor.targetY = yBall.y;
      actor.behavior = 'chase';
      chaseSpeedMult = 1.65;
      setActorMood(actor, 'excited');
      if (Math.hypot(yBall.x - actor.x, yBall.y - actor.y) < 42 && actor.hopCooldown <= 0) {
        const angle = Math.atan2(yBall.y - actor.y, yBall.x - actor.x) + (Math.random() - 0.5) * 1.1;
        yBall.vx = Math.cos(angle) * 265;
        yBall.vy = Math.sin(angle) * 150;
        actor.hopCooldown = 0.7;
        playPopSfx();
        showActorBubble(actor, '我拍！🧶', 1.2);
      }
    } else if (playroomSim.toyMode === 'bed' && playroomSim.bed) {
      const sideSpread = b.w < 460 ? 64 : 84;
      const offsets = [
        { dx: -sideSpread, dy: 2 },
        { dx: 0, dy: -14 },
        { dx: sideSpread, dy: 2 }
      ];
      const off = offsets[idx] || { dx: 0, dy: -4 };
      const tx = Math.max(b.minX, Math.min(b.maxX, playroomSim.bed.x + off.dx));
      const ty = Math.max(b.minY, Math.min(b.maxY, playroomSim.bed.y + off.dy));
      actor.targetX = tx;
      actor.targetY = ty;
      const dist = Math.hypot(tx - actor.x, ty - actor.y);
      const isSettled = actor.behavior === 'bliss' || actor.behavior === 'nap';
      const settleThreshold = isSettled ? 26 : 12;
      if (dist > settleThreshold) {
        actor.behavior = 'walk';
        actor.bedSettledTime = 0;
        actor.bedNapped = false;
        setActorMood(actor, 'happy');
      } else {
        if (Math.abs(playroomSim.bed.x - actor.x) > 14) {
          actor.facing = playroomSim.bed.x >= actor.x ? 1 : -1;
        }
        actor.bedSettledTime = (actor.bedSettledTime || 0) + dt;
        if (actor.bedSettledTime < 0.7) {
          actor.behavior = 'bliss';
          setActorMood(actor, 'bliss');
        } else {
          actor.behavior = 'nap';
          setActorMood(actor, 'nap');
          if (!actor.bedNapped) {
            actor.bedNapped = true;
            if (actor.id === 'cousin_sis') {
              showActorBubble(actor, '軟綿綿貓窩好舒服…Zzz 💤', 2.8);
            }
          }
        }
      }
    } else {
      // Autonomous behavior timer
      actor.timer -= dt;
      if (actor.timer <= 0) {
        pickNextCatBehavior(actor);
      }
    }

    // Move actor toward target when walking or chasing
    let moving = false;
    if (actor.behavior === 'walk' || actor.behavior === 'chase') {
      const dx = actor.targetX - actor.x;
      const dy = actor.targetY - actor.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        moving = true;
        if (Math.abs(dx) > 10) actor.facing = dx >= 0 ? 1 : -1;
        const step = Math.min(dist, actor.speed * chaseSpeedMult * dt);
        actor.x += (dx / dist) * step;
        actor.y += (dy / dist) * step;
        actor.stridePhase += dt * (actor.behavior === 'chase' ? 16 : 10);
      } else if (playroomSim.toyMode === 'free') {
        pickNextCatBehavior(actor);
      }
    }

    // Non-blocking separation: tangential sidestep during laser race; gentle spacing in other active modes
    if (actor.behavior !== 'bliss' && actor.behavior !== 'nap' && actor.behavior !== 'belly') {
      if (playroomSim.toyMode === 'laser') {
        actorList.forEach((other) => {
          if (other.id === actor.id) return;
          const sx = actor.x - other.x;
          const sy = actor.y - other.y;
          const sDist = Math.hypot(sx, sy);
          if (sDist > 0.1 && sDist < 34) {
            const slide = (34 - sDist) * 1.4 * dt;
            const sign = actor.id < other.id ? 1 : -1;
            actor.x = Math.max(b.minX, Math.min(b.maxX, actor.x + (-sy / sDist) * slide * sign));
            actor.y = Math.max(b.minY, Math.min(b.maxY, actor.y + (sx / sDist) * slide * sign));
          }
        });
      } else {
        actorList.forEach((other) => {
          if (other.id === actor.id) return;
          const sx = actor.x - other.x;
          const sy = actor.y - other.y;
          const sDist = Math.hypot(sx, sy);
          const minGap = (actor.behavior === 'social' && other.behavior === 'social') ? 76 : 96;
          if (sDist > 0.1 && sDist < minGap) {
            const push = (minGap - sDist) * 1.6 * dt;
            actor.x = Math.max(b.minX, Math.min(b.maxX, actor.x + (sx / sDist) * push));
            actor.y = Math.max(b.minY, Math.min(b.maxY, actor.y + (sy / sDist) * push));
          }
        });
      }
    }

    // Vertical jump physics (2.5D Z height)
    if (actor.z > 0 || actor.vz > 0) {
      actor.z += actor.vz * dt;
      actor.vz -= 720 * dt;
      if (actor.z <= 0) {
        actor.z = 0;
        actor.vz = 0;
      }
    }

    // Apply transform + 2.5D depth scale + stride leg swing
    if (actor.el) {
      const catMeta = CATS.find((c) => c.id === actor.id);
      const sizeScale = (catMeta && catMeta.sizeScale) || 1;
      const depthRatio = Math.max(0, Math.min(1, (actor.y - b.minY) / Math.max(1, b.maxY - b.minY)));
      const depthScale = (0.86 + depthRatio * 0.22) * sizeScale;
      actor.el.style.transform = `translate3d(${actor.x.toFixed(1)}px, ${actor.y.toFixed(1)}px, 0)`;
      actor.el.style.zIndex = String(20 + Math.round(actor.y));

      const scaler = actor.el.querySelector('.roaming-cat-scaler');
      if (scaler) scaler.style.transform = `scale(${depthScale.toFixed(3)})`;

      const flip = actor.el.querySelector('.roaming-cat-flip');
      if (flip) flip.style.transform = `scaleX(${actor.facing})`;

      const rig = actor.el.querySelector('.cat25-rig');
      if (rig) {
        const bob = moving ? -Math.abs(Math.sin(actor.stridePhase)) * 3.2 : 0;
        const totalLift = -actor.z + bob;
        if (actor.visualMood === 'nap' || actor.visualMood === 'belly') {
          rig.style.transform = `translateY(${(-actor.z + 4).toFixed(1)}px)`;
        } else {
          rig.style.transform = `translateY(${totalLift.toFixed(1)}px)`;
        }
      }

      const shadow = actor.el.querySelector('.cat25-shadow');
      if (shadow) {
        const shScale = Math.max(0.45, 1 - actor.z / 140);
        shadow.style.transform = `translateX(-50%) scale(${shScale.toFixed(2)})`;
        shadow.style.opacity = String(Math.max(0.3, 1 - actor.z / 140));
      }

      // Articulated 4-paw walking animation
      const fl = actor.el.querySelector('.cat25-leg-fl');
      const fr = actor.el.querySelector('.cat25-leg-fr');
      const bl = actor.el.querySelector('.cat25-leg-bl');
      const br = actor.el.querySelector('.cat25-leg-br');
      if (fl && fr && bl && br) {
        if (moving) {
          const s1 = Math.sin(actor.stridePhase) * 4.5;
          const l1 = -Math.max(0, Math.cos(actor.stridePhase)) * 3.5;
          const s2 = Math.sin(actor.stridePhase + Math.PI) * 4.5;
          const l2 = -Math.max(0, Math.cos(actor.stridePhase + Math.PI)) * 3.5;
          fl.style.transform = `translate(${s1.toFixed(1)}px, ${l1.toFixed(1)}px)`;
          br.style.transform = `translate(${s1.toFixed(1)}px, ${l1.toFixed(1)}px)`;
          fr.style.transform = `translate(${s2.toFixed(1)}px, ${l2.toFixed(1)}px)`;
          bl.style.transform = `translate(${s2.toFixed(1)}px, ${l2.toFixed(1)}px)`;
        } else if (actor.behavior === 'groom') {
          fl.style.transform = 'translate(3px, -16px) rotate(-18deg)';
          fr.style.transform = '';
          bl.style.transform = '';
          br.style.transform = '';
        } else {
          fl.style.transform = '';
          fr.style.transform = '';
          bl.style.transform = '';
          br.style.transform = '';
        }
      }
    }
  });

  playroomSim.rafId = requestAnimationFrame(updatePlayroomFrame);
}

function startPlayroomLoop() {
  if (playroomSim.rafId) return;
  playroomSim.lastTs = 0;
  playroomSim.rafId = requestAnimationFrame(updatePlayroomFrame);
}

function stopPlayroomLoop() {
  if (playroomSim.rafId) {
    cancelAnimationFrame(playroomSim.rafId);
    playroomSim.rafId = null;
  }
}

function greetPlayroomOnOpen() {
  const cat = getActiveCat();
  const actor = playroomSim.actors[cat.id];
  const logEl = document.getElementById('playroom-activity-log');
  if (!actor) return;

  const hour = new Date().getHours();
  let greeting = '';
  if (playroomSim.lightsOff) {
    greeting = `Zzz…夜深喇，${cat.name} 等緊同你一齊蓋被被瞓覺覺 🌙`;
  } else if (hour >= 5 && hour < 12) {
    greeting = `早晨呀小主人！${cat.name} 今日一早就準備好同你玩同傾計！☀️`;
  } else if (hour >= 12 && hour < 18) {
    greeting = `午安呀！${cat.name} 掛住你啦，嚟摸下我肚腩定一齊玩好？🌤️`;
  } else if (hour >= 18 && hour < 22) {
    greeting = `晚上好呀！溫完書嚟同${cat.name}放鬆傾下計、換新衫啦！🌆`;
  } else {
    greeting = `夜深啦！試下撳右上角「🌙 關燈瞓覺」陪三寶一齊瞓覺啦？🌙`;
  }

  showActorBubble(actor, greeting, 4.2);
  if (logEl) logEl.textContent = `👋 ${cat.name}同你打招呼：「${greeting}」`;
}

function handlePlayroomChat(topic) {
  const cat = getActiveCat();
  const actor = playroomSim.actors[cat.id];
  const logEl = document.getElementById('playroom-activity-log');
  const look = getCatWardrobe(cat.id);
  const outfit = look.outfit ? CAT_OUTFITS.find((o) => o.id === look.outfit) : null;
  const fedCount = (state.catFedCounts && state.catFedCounts[cat.id]) || 0;
  const totalWords = (state.learnedWords ? state.learnedWords.length : 0) + (state.learnedEnWords ? state.learnedEnWords.length : 0);

  let reply = '';
  if (topic === 'greet') {
    const greetsByCat = {
      captain: [
        '喵嗚～小主人返嚟探我哋啦！要摸下我隻軟耳仔嗎？🐾',
        'Hi 小主人！今日隊長我都一樣咁有精神，隨時出發去冒險！🚀'
      ],
      cousin_sis: [
        '哈囉呀～表妹好掛住你呀！今日有冇幫我著靚靚裙仔呀？🎀',
        '喵～見返你真開心，我轉個圈圈俾你睇！💖'
      ],
      cousin_bro: [
        'Yo！表弟到場！你想玩逗貓棒定雷射筆先？⚡',
        '喵哈哈！小主人嚟陪我玩呀，我今日跑得特別快！🐾'
      ]
    };
    const pool = greetsByCat[cat.id] || ['喵嗚～見到你真好！💕'];
    reply = pool[Math.floor(Math.random() * pool.length)];
    if (actor) setActorMood(actor, 'happy');
  } else if (topic === 'mood') {
    if (playroomSim.lightsOff || (actor && actor.behavior === 'nap')) {
      reply = '依家暖笠笠又靜靜地，好啱同你齊齊發個甜夢呀…Zzz 💤';
    } else if (outfit) {
      reply = `著住「${outfit.name}」成個人特別靚，今日心情滿分！👗✨`;
    } else if (fedCount > 0) {
      reply = `今日食咗 ${fedCount} 份香噴噴零食，個肚仔好滿足好開心！🥰`;
    } else {
      reply = '心情超好！如果可以食條肉泥貓條就仲開心添～🥢';
    }
    if (actor) setActorMood(actor, 'bliss');
  } else {
    if (totalWords >= 10) {
      reply = `嘩！你已經學咗 ${totalWords} 個中英文生字啦！${cat.name} 超級佩服你，繼續加油！🌟`;
    } else {
      reply = `${cat.name} 會一直陪住你拼英文字同認中文字，每日學幾個就越嚟越叻！📚💪`;
    }
    if (actor) setActorMood(actor, 'excited');
  }

  if (actor) {
    if (actor.behavior !== 'nap' && actor.behavior !== 'belly') {
      actor.behavior = 'idle';
      actor.timer = 2.4;
    }
    showActorBubble(actor, reply, 4.0);
    spawnActorHearts(actor, ['💬', '💖', '✨']);
  }
  if (logEl) logEl.textContent = `💬 ${cat.name}話：「${reply}」`;
  playTone(659.25, 0.07, 'triangle', 0, 0.06);
  playTone(880, 0.09, 'triangle', 0.07, 0.05);
  recordPlayroomWishInteraction(document.getElementById('playroom-chat-row'));
}

function initPlayroomArena() {
  initPlayroomActors();
  createPlayroomActorsDOM();
  bindPlayroomArenaEvents();
  setPlayroomToyMode(playroomSim.toyMode || 'free');
  syncPlayroomLightsUI();
  renderPlayroomWishBar();
  renderPlayroomFocusDock();
  greetPlayroomOnOpen();
  startPlayroomLoop();
}

function renderPlayroomFocusDockStatus() {
  const statusEl = document.getElementById('playroom-focus-status');
  const actor = playroomSim.actors[state.activeCat];
  if (!statusEl || !actor) return;
  statusEl.textContent = `目前動態：${BEHAVIOR_LABELS[actor.behavior] || '自由放鬆中'}`;
}

function renderPlayroomFocusDock() {
  const cat = getActiveCat();
  const look = getCatWardrobe(cat.id);
  const outfit = look.outfit ? CAT_OUTFITS.find((o) => o.id === look.outfit) : null;
  const fedCount = (state.catFedCounts && state.catFedCounts[cat.id]) || 0;

  const titleEl = document.getElementById('playroom-focus-title');
  const outfitEl = document.getElementById('playroom-focus-outfit');
  const actionsEl = document.getElementById('playroom-quick-actions');
  if (titleEl) titleEl.textContent = `🐱 目前主角：${cat.name}（已食 ${fedCount} 份零食）`;
  if (outfitEl) outfitEl.textContent = outfit ? `👗 ${outfit.name}` : '未穿貓衣服';
  renderPlayroomFocusDockStatus();
  if (!actionsEl) return;

  actionsEl.innerHTML = `
    <button type="button" class="quick-care-btn dress-btn" id="btn-playroom-open-wardrobe">👗 幫${cat.name}換新衫</button>
    <button type="button" class="quick-care-btn" data-quick-snack="fish">🐟 小魚乾 (2🍯)</button>
    <button type="button" class="quick-care-btn" data-quick-snack="churu">🥢 肉泥貓條 (3🍯)</button>
    <div class="playroom-chat-row" id="playroom-chat-row">
      <button type="button" class="chat-pill-btn" data-chat-topic="greet">👋 打招呼</button>
      <button type="button" class="chat-pill-btn" data-chat-topic="mood">💬 問下心情</button>
      <button type="button" class="chat-pill-btn" data-chat-topic="encourage">🎯 講句鼓勵話</button>
    </div>
  `;

  const openBtn = document.getElementById('btn-playroom-open-wardrobe');
  if (openBtn) openBtn.addEventListener('click', () => openModal('modal-wardrobe'));

  actionsEl.querySelectorAll('[data-quick-snack]').forEach((btn) => {
    btn.addEventListener('click', () => handleQuickPlayroomSnack(btn.dataset.quickSnack));
  });
  actionsEl.querySelectorAll('[data-chat-topic]').forEach((btn) => {
    btn.addEventListener('click', () => handlePlayroomChat(btn.dataset.chatTopic));
  });
}

function triggerBellyTickleVisual(actor) {
  if (!actor || !actor.el) return;
  const wrap = actor.el.querySelector('.cat25-wrap');
  if (wrap) {
    wrap.classList.remove('belly-tickle');
    void wrap.offsetWidth;
    wrap.classList.add('belly-tickle');
  }
}

function handleBellyRubMotion(catId) {
  const actor = playroomSim.actors[catId];
  if (!actor || actor.behavior !== 'belly') return;
  const now = Date.now();
  if (actor.lastRubAt && now - actor.lastRubAt < 280) return;
  actor.lastRubAt = now;
  actor.timer = 5.2;
  playTone(440, 0.05, 'sine', 0, 0.045);
  playTone(554, 0.06, 'sine', 0.04, 0.04);
  triggerBellyTickleVisual(actor);
  spawnActorHearts(actor, ['💖', '✨']);
  recordPlayroomWishInteraction(actor.el);
}

function handlePetPlayroomCat(catId) {
  const cat = CATS.find((c) => c.id === catId);
  const actor = playroomSim.actors[catId];
  if (!cat || !actor) return;
  state.activeCat = catId;
  saveProgress();
  refreshBearAvatars();

  // Purring happy chord (no jump!)
  playTone(392, 0.08, 'sine', 0, 0.07);
  playTone(523.25, 0.11, 'sine', 0.06, 0.07);

  // Flop on the floor exposing tummy for belly rubs
  actor.z = 0;
  actor.vz = 0;
  actor.behavior = 'belly';
  actor.timer = 5.2;
  actor.lastRubAt = Date.now();
  setActorMood(actor, 'belly');
  triggerBellyTickleVisual(actor);

  const line = cat.petReactions[Math.floor(Math.random() * cat.petReactions.length)];
  showActorBubble(actor, line, 3.0);
  spawnActorHearts(actor, ['👋', '💖', '✨']);

  const logEl = document.getElementById('playroom-activity-log');
  if (logEl) logEl.textContent = `🥰 「${cat.name}」攤喺地上露出肚腩任你摸！（移動滑鼠／手指喺佢肚仔掃下可以繼續搔肚腩～）`;
  renderPlayroomFocusDock();
  recordPlayroomWishInteraction(actor.el);
}

function handleQuickPlayroomSnack(snackId) {
  const snack = CAT_SNACKS.find((s) => s.id === snackId);
  if (!snack) return;
  const cat = getActiveCat();
  const actor = playroomSim.actors[cat.id];
  const logEl = document.getElementById('playroom-activity-log');
  if (state.honey < snack.cost) {
    playTone(330, 0.12, 'sine', 0, 0.08);
    if (logEl) logEl.textContent = `🍯 蜂蜜唔夠 ${snack.cost} 呀，去答幾題題目或者喺衣櫃按「測試 +10 🍯」就可以請${cat.name}食零食！`;
    return;
  }
  state.honey -= snack.cost;
  state.catFedCounts[cat.id] = (state.catFedCounts[cat.id] || 0) + 1;
  saveProgress();
  updateTopBarUI();
  renderPlayroomFocusDock();
  playTone(587.33, 0.09, 'triangle', 0, 0.09);
  playTone(783.99, 0.12, 'triangle', 0.08, 0.09);

  if (actor) {
    setActorMood(actor, 'bliss');
    showActorBubble(actor, `${snack.emoji} ${snack.reaction}`, 3);
    spawnActorHearts(actor, ['💖', snack.emoji, '✨']);
  }
  if (logEl) logEl.textContent = `${cat.name}開心地食晒${snack.emoji} ${snack.name}！`;
}

function triggerPlayroomToy(toyId) {
  setPlayroomToyMode(toyId);
}

function openModal(id) {
  playPopSfx();
  if (id === 'modal-stickers') renderStickerModal();
  if (id === 'modal-wardrobe') renderWardrobeModal();
  if (id === 'modal-parent') {
    const zhInput = document.getElementById('custom-words-input');
    const zhStatus = document.getElementById('custom-words-status');
    zhInput.value = state.customWords.join(' ');
    zhStatus.textContent = state.customWords.length > 0 ? `已儲存 ${state.customWords.length} 個中文自訂字詞` : '';

    const enInput = document.getElementById('custom-en-input');
    const enChk = document.getElementById('chk-replace-en-defaults');
    const enStatus = document.getElementById('custom-en-status');
    enInput.value = state.customEnRaw;
    enChk.checked = state.replaceEnDefaults;
    enStatus.textContent = state.customEnWords.length > 0
      ? `已儲存 ${state.customEnWords.length} 個自訂英文生字（共 ${getAllEnglishPool().length} 個可用）`
      : '';
  }
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function init() {
  loadProgress();
  preloadVoiceClips();
  setActiveZone(state.activeZone);
  updateTopBarUI();
  renderHomeCurriculumFilters();

  // Global first-tap Safari audio unlock (retried until audioUnlocked succeeds)
  const firstUnlock = () => {
    unlockAudioForSafari();
    if (audioUnlocked) {
      document.removeEventListener('pointerdown', firstUnlock, true);
      document.removeEventListener('touchstart', firstUnlock, true);
      document.removeEventListener('click', firstUnlock, true);
    }
  };
  document.addEventListener('pointerdown', firstUnlock, true);
  document.addEventListener('touchstart', firstUnlock, true);
  document.addEventListener('click', firstUnlock, true);

  const homeMascot = document.getElementById('home-mascot');
  refreshBearAvatars();
  homeMascot.addEventListener('click', () => {
    playedWelcomeOnce = true;
    playVoiceCue('welcome');
  });

  document.getElementById('btn-wardrobe').addEventListener('click', () => openModal('modal-wardrobe'));

  const playroomNav = document.getElementById('btn-playroom');
  if (playroomNav) {
    playroomNav.addEventListener('click', () => {
      stopAllVoices();
      playPopSfx();
      showScreen('playroom');
    });
  }

  const playroomWardrobeBtn = document.getElementById('btn-playroom-wardrobe');
  if (playroomWardrobeBtn) {
    playroomWardrobeBtn.addEventListener('click', () => openModal('modal-wardrobe'));
  }

  const playroomLightsBtn = document.getElementById('btn-playroom-lights');
  if (playroomLightsBtn) {
    playroomLightsBtn.addEventListener('click', () => setPlayroomLights(!playroomSim.lightsOff));
  }

  document.querySelectorAll('.toy-btn').forEach((btn) => {
    btn.addEventListener('click', () => triggerPlayroomToy(btn.dataset.toy));
  });

  document.getElementById('btn-test-add-honey').addEventListener('click', () => {
    state.honey += 10;
    saveProgress();
    renderWardrobeModal();
    playPopSfx();
    const msgEl = document.getElementById('wardrobe-bear-msg');
    if (msgEl) msgEl.textContent = '🧪 測試模式：已加上 +10 🍯，快啲買零食請貓貓食同試新衫啦！';
  });

  document.getElementById('btn-replay-greeting').addEventListener('click', () => {
    playedWelcomeOnce = true;
    playVoiceCue('welcome');
  });

  els.tabZoneZh.addEventListener('click', () => {
    playPopSfx();
    setActiveZone('zh');
  });
  els.tabZoneEn.addEventListener('click', () => {
    playPopSfx();
    setActiveZone('en');
  });

  const enImportBtn = document.getElementById('btn-open-en-import');
  if (enImportBtn) enImportBtn.addEventListener('click', () => openModal('modal-parent'));

  document.querySelectorAll('.mode-card').forEach((card) => {
    card.addEventListener('click', () => startMode(card.dataset.mode));
  });

  els.btnHome.addEventListener('click', () => {
    stopAllVoices();
    showScreen('home');
    updateTopBarUI();
    playPopSfx();
  });

  els.btnPlayAgain.addEventListener('click', () => {
    if (state.currentMode) startMode(state.currentMode);
  });

  document.getElementById('btn-back-home').addEventListener('click', () => {
    stopAllVoices();
    playPopSfx();
    updateTopBarUI();
    showScreen('home');
  });

  els.btnSoundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    if (!state.soundEnabled) stopAllVoices();
    else playPopSfx();
    saveProgress();
    updateTopBarUI();
  });

  els.btnStickers.addEventListener('click', () => openModal('modal-stickers'));
  els.btnParent.addEventListener('click', () => openModal('modal-parent'));

  document.getElementById('btn-quiz-learned-from-book').addEventListener('click', () => {
    const learned = getLearnedVocabItems();
    if (learned.length === 0) return;
    closeModal('modal-stickers');
    playPopSfx();
    launchReviewWithItems(learned.slice(0, REVIEW_DEFAULT_SIZE), 'mixed');
  });

  document.getElementById('btn-quiz-en-from-book').addEventListener('click', () => {
    const enLearned = getLearnedEnglishItems();
    if (enLearned.length === 0) return;
    closeModal('modal-stickers');
    playPopSfx();
    launchEnReviewWithItems(enLearned.slice(0, REVIEW_DEFAULT_SIZE), 'mixed');
  });

  document.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', () => closeModal(el.dataset.close));
  });

  document.getElementById('btn-save-custom-words').addEventListener('click', () => {
    const raw = document.getElementById('custom-words-input').value;
    const list = raw.split(/[\s,，、;；\n]+/).map((s) => s.trim()).filter((s) => s.length > 0);
    state.customWords = Array.from(new Set(list));
    saveProgress();
    updateTopBarUI();
    renderHomeCurriculumFilters();
    playSuccessCue();
    document.getElementById('custom-words-status').textContent = `✅ 已儲存 ${state.customWords.length} 個中文自訂字詞！`;
  });

  document.getElementById('btn-save-custom-en').addEventListener('click', () => {
    const raw = document.getElementById('custom-en-input').value;
    const replaceChk = document.getElementById('chk-replace-en-defaults').checked;
    const parsed = parseCustomEnText(raw);
    state.customEnRaw = raw;
    state.customEnWords = parsed;
    state.replaceEnDefaults = replaceChk && parsed.length > 0;
    saveProgress();
    updateTopBarUI();
    renderHomeCurriculumFilters();
    playSuccessCue();

    const status = document.getElementById('custom-en-status');
    if (replaceChk && parsed.length === 0) {
      status.textContent = '⚠️ 尚未輸入英文生字，已暫時保留預設生字！';
    } else {
      status.textContent = `✅ 已儲存 ${parsed.length} 個英文生字（目前英文區共有 ${getAllEnglishPool().length} 個生字）！`;
    }
  });

  document.getElementById('btn-reset-progress').addEventListener('click', () => {
    state.stars = 0;
    state.honey = 0;
    state.activeCat = 'captain';
    state.catFedCounts = {};
    state.dailyWish = { date: '', count: 0, claimed: false };
    state.unlockedOutfits = [];
    state.unlockedAccessories = [];
    state.catWardrobe = {
      captain: { outfit: null, eyes: null, ear: null },
      cousin_sis: { outfit: null, eyes: null, ear: null },
      cousin_bro: { outfit: null, eyes: null, ear: null }
    };
    state.unlockedStickers = [];
    state.learnedWords = [];
    state.wordStats = {};
    state.enLearnedWords = [];
    state.enWordStats = {};
    refreshBearAvatars();
    saveProgress();
    updateTopBarUI();
    closeModal('modal-parent');
    playPopSfx();
  });
}

document.addEventListener('DOMContentLoaded', init);
