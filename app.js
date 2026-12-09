(function () {
  "use strict";

  const TOTAL_ROUNDS = 3;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const MAX_HISTORY_ITEMS = 10;
  const RECENT_PAINTINGS_MAX = 15;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;
  const HISTORY_STORAGE_KEY = "iroguesser_paintings_history_v1";
  const RECENT_PAINTINGS_STORAGE_KEY = "iroguesser_paintings_recent_ids_v1";
  const PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_player_name";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-paintings/";

  // 名画専用 16色パレット（油絵・印象派・浮世絵の色域／4列×4段）
  const PALETTE_16 = [
    { name: "深紅", hex: "#7A1C1C", rgb: { r: 122, g: 28, b: 28 } },
    { name: "朱色", hex: "#C83E2B", rgb: { r: 200, g: 62, b: 43 } },
    { name: "ローズ", hex: "#C97A7E", rgb: { r: 201, g: 122, b: 126 } },
    { name: "テラコッタ", hex: "#B85D3B", rgb: { r: 184, g: 93, b: 59 } },
    { name: "焦げ茶", hex: "#5C3A21", rgb: { r: 92, g: 58, b: 33 } },
    { name: "黄土", hex: "#C68B3C", rgb: { r: 198, g: 139, b: 60 } },
    { name: "山吹", hex: "#E5B83B", rgb: { r: 229, g: 184, b: 59 } },
    { name: "象牙", hex: "#E2D4A7", rgb: { r: 226, g: 212, b: 167 } },
    { name: "オリーブ", hex: "#6B7A3E", rgb: { r: 107, g: 122, b: 62 } },
    { name: "若草", hex: "#7FA67B", rgb: { r: 127, g: 166, b: 123 } },
    { name: "深緑", hex: "#2B5B46", rgb: { r: 43, g: 91, b: 70 } },
    { name: "青緑", hex: "#4B8B8B", rgb: { r: 75, g: 139, b: 139 } },
    { name: "空色", hex: "#7EAAC8", rgb: { r: 126, g: 170, b: 200 } },
    { name: "群青", hex: "#2E5894", rgb: { r: 46, g: 88, b: 148 } },
    { name: "濃紺", hex: "#1B2F4F", rgb: { r: 27, g: 47, b: 79 } },
    { name: "紫", hex: "#6E4B7E", rgb: { r: 110, g: 75, b: 126 } },
  ];

  // OKLab Scoring Configuration (名画向けデッドゾーン緩和・40% / 40% / 20%)
  const SCORE_CONFIG = {
    maxHue: 2000,
    maxChroma: 2000,
    maxLight: 1000,
    hueDeadzone: 12.0,
    darkHueBonus: 6.0,
    hueZero: 90.0,
    chromaDeadzone: 0.18,
    chromaZeroLow: 1.0,
    chromaZeroHigh: 1.8,
    chromaFloorBase: 0.05,
    darkChromaFloor: 0.02,
    lightDeadzone: 0.045,
    lightZero: 0.35,
    curveExp: 1.15,
  };

  const {
    PAINTINGS,
    loadPaintingImage,
    rgbToOklab,
    shuffleFisherYates,
    getUniquePaintingPool,
    findPaintingPin,
  } = window.IroGuesserPaintings;

  const Ranking = window.IroGuesserRanking;
  const PAINTING_BY_ID = new Map(PAINTINGS.map((p) => [p.id, p]));

  // DOM Elements
  const hudProgress = document.getElementById("hud-progress");
  const hudBest = document.getElementById("hud-best");
  const btnOpenHistory = document.getElementById("btn-open-history");
  const btnOpenRanking = document.getElementById("btn-open-ranking");

  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");

  const canvasColor = document.getElementById("canvas-color");
  const canvasGray = document.getElementById("canvas-gray");
  const colorCtx = canvasColor.getContext("2d", { willReadFrequently: true });
  const grayCtx = canvasGray.getContext("2d", { willReadFrequently: true });
  const stageLoading = document.getElementById("stage-loading");
  const loupeMarker = document.getElementById("loupe-marker");
  const artworkTitle = document.getElementById("artwork-title");
  const stageHint = document.getElementById("stage-hint");

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
  const chipGuess = document.getElementById("chip-guess");
  const chipGuessVal = document.getElementById("chip-guess-val");
  const chipTarget = document.getElementById("chip-target");
  const chipTargetVal = document.getElementById("chip-target-val");

  const paletteGrid = document.getElementById("palette-grid");
  const btnAction = document.getElementById("btn-action");

  const sliders = {
    r: document.getElementById("slider-r"),
    g: document.getElementById("slider-g"),
    b: document.getElementById("slider-b"),
  };
  const trackBgs = {
    r: document.getElementById("track-bg-r"),
    g: document.getElementById("track-bg-g"),
    b: document.getElementById("track-bg-b"),
  };
  const diffBands = {
    r: document.getElementById("diff-band-r"),
    g: document.getElementById("diff-band-g"),
    b: document.getElementById("diff-band-b"),
  };
  const targetPins = {
    r: document.getElementById("target-pin-r"),
    g: document.getElementById("target-pin-g"),
    b: document.getElementById("target-pin-b"),
  };
  const thumbs = {
    r: document.getElementById("thumb-r"),
    g: document.getElementById("thumb-g"),
    b: document.getElementById("thumb-b"),
  };

  const badgeNewRecord = document.getElementById("badge-new-record");
  const finalTotal = document.getElementById("final-total");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalRankTitle = document.getElementById("final-rank-title");
  const finalList = document.getElementById("final-list");

  const rankingFormWrap = document.getElementById("ranking-form-wrap");
  const rankingAutoWrap = document.getElementById("ranking-auto-wrap");
  const rankingAutoText = document.getElementById("ranking-auto-text");
  const rankingLockedWrap = document.getElementById("ranking-locked-wrap");
  const rankingLockedText = document.getElementById("ranking-locked-text");
  const rankingEncourageWrap = document.getElementById("ranking-encourage-wrap");
  const rankingEncourageText = document.getElementById("ranking-encourage-text");
  const inputPlayerName = document.getElementById("input-player-name");
  const nameWidthCounter = document.getElementById("name-width-counter");
  const btnSubmitRanking = document.getElementById("btn-submit-ranking");
  const rankingSubmitStatus = document.getElementById("ranking-submit-status");

  const btnShareX = document.getElementById("btn-share-x");
  const btnCopyResult = document.getElementById("btn-copy-result");
  const copyFeedback = document.getElementById("copy-feedback");
  const btnPlayAgain = document.getElementById("btn-play-again");

  // Modals: History (List + Detail View) & Ranking
  const modalHistory = document.getElementById("modal-history");
  const btnCloseHistory = document.getElementById("btn-close-history");
  const historyList = document.getElementById("history-list");
  const historyDetailView = document.getElementById("history-detail-view");
  const btnHistoryBack = document.getElementById("btn-history-back");
  const historyDetailImg = document.getElementById("history-detail-img");
  const historyLoupeMarker = document.getElementById("history-loupe-marker");
  const historyDetailTitle = document.getElementById("history-detail-title");
  const historyDetailArtist = document.getElementById("history-detail-artist");
  const historyDetailScore = document.getElementById("history-detail-score");
  const historyDetailPerfect = document.getElementById("history-detail-perfect");
  const historyChipGuess = document.getElementById("history-chip-guess");
  const historyChipGuessVal = document.getElementById("history-chip-guess-val");
  const historyChipTarget = document.getElementById("history-chip-target");
  const historyChipTargetVal = document.getElementById("history-chip-target-val");

  const historyTrackBgs = {
    r: document.getElementById("history-track-bg-r"),
    g: document.getElementById("history-track-bg-g"),
    b: document.getElementById("history-track-bg-b"),
  };
  const historyDiffBands = {
    r: document.getElementById("history-diff-band-r"),
    g: document.getElementById("history-diff-band-g"),
    b: document.getElementById("history-diff-band-b"),
  };
  const historyTargetPins = {
    r: document.getElementById("history-target-pin-r"),
    g: document.getElementById("history-target-pin-g"),
    b: document.getElementById("history-target-pin-b"),
  };
  const historyThumbs = {
    r: document.getElementById("history-thumb-r"),
    g: document.getElementById("history-thumb-g"),
    b: document.getElementById("history-thumb-b"),
  };

  const modalRanking = document.getElementById("modal-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const rankingCountdown = document.getElementById("ranking-countdown");
  const rankingLockedBanner = document.getElementById("ranking-locked-banner");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const rankingList = document.getElementById("ranking-list");

  let copyTimer = null;
  let countdownTimer = null;

  const state = {
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    deck: [],
    shuffledPool: [],
    nextFallbackIdx: TOTAL_ROUNDS,
    roundIndex: 0,
    totalScore: 0,
    history: [],
    usedHues: [],
    guessRgb: { r: 128, g: 128, b: 128 },
    selectedPaletteIndex: null,
    currentPaintingData: null,
    loadToken: 0,
    latestRecord: null,
    rankingSubmittedThisRun: false,
  };

  // --- Deck Selection (Uniform Artwork-Unit Fisher-Yates + 15-Artwork Cooldown) ---
  function loadRecentPaintingIds() {
    try {
      const raw = window.localStorage.getItem(RECENT_PAINTINGS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const seen = new Set();
      const cleaned = [];
      for (const item of parsed) {
        const pid = String(item || "").trim();
        if (pid && !seen.has(pid)) {
          seen.add(pid);
          cleaned.push(pid);
          if (cleaned.length >= RECENT_PAINTINGS_MAX) break;
        }
      }
      return cleaned;
    } catch (_err) {
      return [];
    }
  }

  function saveRecentPaintingIds(ids) {
    try {
      const seen = new Set();
      const cleaned = [];
      for (const item of Array.isArray(ids) ? ids : []) {
        const pid = String(item || "").trim();
        if (pid && !seen.has(pid)) {
          seen.add(pid);
          cleaned.push(pid);
          if (cleaned.length >= RECENT_PAINTINGS_MAX) break;
        }
      }
      window.localStorage.setItem(
        RECENT_PAINTINGS_STORAGE_KEY,
        JSON.stringify(cleaned)
      );
      return cleaned;
    } catch (_err) {
      return [];
    }
  }

  function recordRecentPaintingId(id) {
    const pid = String(id || "").trim();
    if (!pid) return [];
    const current = loadRecentPaintingIds().filter((c) => c !== pid);
    return saveRecentPaintingIds([pid, ...current]);
  }

  function createRandomDeck(options = {}) {
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const sourcePool = getUniquePaintingPool(options.pool || PAINTINGS);
    const validIds = new Set(sourcePool.map((p) => p.id));
    const rawRecent = Array.isArray(options.recentIds)
      ? options.recentIds
      : loadRecentPaintingIds();
    const recent = [];
    const recentSet = new Set();

    for (const id of rawRecent) {
      const pid = String(id || "").trim();
      if (validIds.has(pid) && !recentSet.has(pid)) {
        recentSet.add(pid);
        recent.push(pid);
        if (recent.length >= RECENT_PAINTINGS_MAX) break;
      }
    }

    const fresh = shuffleFisherYates(
      sourcePool.filter((p) => !recentSet.has(p.id)),
      rng
    );
    const byId = new Map(sourcePool.map((p) => [p.id, p]));
    const oldestFirstRecent = recent
      .slice()
      .reverse()
      .map((pid) => byId.get(pid))
      .filter(Boolean);

    const ordered = [...fresh, ...oldestFirstRecent];
    return {
      deck: ordered.slice(0, TOTAL_ROUNDS),
      shuffledPool: ordered,
    };
  }

  // --- Recent 10 Games History & Best Score (localStorage) ---
  function loadHistoryStore() {
    const empty = { bestTotal: 0, history: [] };
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        bestTotal: Number(parsed && parsed.bestTotal) || 0,
        history: Array.isArray(parsed && parsed.history)
          ? parsed.history.slice(0, MAX_HISTORY_ITEMS)
          : [],
      };
    } catch (_err) {
      return empty;
    }
  }

  function saveHistoryStore(store) {
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify({
          bestTotal: store.bestTotal,
          history: store.history.slice(0, MAX_HISTORY_ITEMS),
        })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  function recordCompletedGame(gameEntry) {
    const store = loadHistoryStore();
    const hasPrior = store.history.length > 0 || store.bestTotal > 0;
    const isNewRecord =
      (!hasPrior && gameEntry.totalScore > 0) ||
      (hasPrior && gameEntry.totalScore > store.bestTotal);
    if (gameEntry.totalScore > store.bestTotal) {
      store.bestTotal = gameEntry.totalScore;
    }
    store.history = [gameEntry, ...store.history].slice(0, MAX_HISTORY_ITEMS);
    saveHistoryStore(store);
    return { isNewRecord, bestTotal: store.bestTotal };
  }

  function loadSavedPlayerName() {
    try {
      return window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY) || "";
    } catch (_err) {
      return "";
    }
  }

  function savePlayerName(name) {
    try {
      window.localStorage.setItem(PLAYER_NAME_STORAGE_KEY, name);
    } catch (_err) {
      // ignore
    }
  }

  // --- Color Utilities & Relaxed Painting OKLab Scoring ---
  function rgbStr(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  function rgbToHex(rgb) {
    const h = (n) =>
      Math.min(255, Math.max(0, Math.round(n)))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
      };
    }
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return {
        r: parseInt(clean[0] + clean[0], 16),
        g: parseInt(clean[1] + clean[1], 16),
        b: parseInt(clean[2] + clean[2], 16),
      };
    }
    return { r: 128, g: 128, b: 128 };
  }

  function normalizeRgb(rawRgb, fallbackHex) {
    if (
      rawRgb &&
      typeof rawRgb.r === "number" &&
      typeof rawRgb.g === "number" &&
      typeof rawRgb.b === "number"
    ) {
      return {
        r: Math.min(255, Math.max(0, Math.round(rawRgb.r))),
        g: Math.min(255, Math.max(0, Math.round(rawRgb.g))),
        b: Math.min(255, Math.max(0, Math.round(rawRgb.b))),
      };
    }
    return hexToRgb(fallbackHex);
  }

  function getContrastTextColor(rgb) {
    const { L } = rgbToOklab(rgb.r, rgb.g, rgb.b);
    return L >= 0.68 ? "#0f172a" : "#ffffff";
  }

  function calculateScore(targetRgb, guessRgb) {
    const t = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const g = rgbToOklab(guessRgb.r, guessRgb.g, guessRgb.b);

    const Ct = Math.hypot(t.a, t.b);
    const Cg = Math.hypot(g.a, g.b);

    if (
      targetRgb.r === guessRgb.r &&
      targetRgb.g === guessRgb.g &&
      targetRgb.b === guessRgb.b
    ) {
      return {
        score: MAX_ROUND_SCORE,
        scoreHue: SCORE_CONFIG.maxHue,
        scoreChroma: SCORE_CONFIG.maxChroma,
        scoreLight: SCORE_CONFIG.maxLight,
        thetaDeg: 0,
        dL: 0,
        chromaDelta: 0,
        targetLab: t,
        guessLab: g,
      };
    }

    const darkFactor = Math.max(0, Math.min(1, (0.35 - t.L) / 0.2));
    const effHueDz =
      SCORE_CONFIG.hueDeadzone + SCORE_CONFIG.darkHueBonus * darkFactor;
    const chromaFloor =
      SCORE_CONFIG.chromaFloorBase + SCORE_CONFIG.darkChromaFloor * darkFactor;

    const chromaRatio = Cg / Math.max(Ct, 0.001);
    let thetaDeg = 0;
    if (Ct > 0 && Cg > 0) {
      const cosT = Math.max(
        -1,
        Math.min(1, (t.a * g.a + t.b * g.b) / (Ct * Cg))
      );
      thetaDeg = Math.acos(cosT) * (180 / Math.PI);
    }

    let wc = 1.0;
    if (chromaRatio <= 0.25 || Cg < 0.012) {
      wc = 0;
    } else if (chromaRatio < 0.6) {
      wc = (chromaRatio - 0.25) / 0.35;
    }

    const thetaEff = Math.max(0, thetaDeg - effHueDz);
    const hueSpan = Math.max(1, SCORE_CONFIG.hueZero - effHueDz);
    const sHue =
      wc * Math.max(0, 1 - Math.pow(thetaEff / hueSpan, SCORE_CONFIG.curveExp));

    const r = Math.hypot(t.a - g.a, t.b - g.b) / Math.max(Ct, chromaFloor);
    const rMax =
      Cg > Ct ? SCORE_CONFIG.chromaZeroHigh : SCORE_CONFIG.chromaZeroLow;
    const rEff = Math.max(0, r - SCORE_CONFIG.chromaDeadzone);
    const chromaSpan = Math.max(0.01, rMax - SCORE_CONFIG.chromaDeadzone);
    const sChroma = Math.max(
      0,
      1 - Math.pow(rEff / chromaSpan, SCORE_CONFIG.curveExp)
    );

    const dL = Math.abs(t.L - g.L);
    const dLEff = Math.max(0, dL - SCORE_CONFIG.lightDeadzone);
    const lightSpan = Math.max(
      0.01,
      SCORE_CONFIG.lightZero - SCORE_CONFIG.lightDeadzone
    );
    const sLight = Math.max(
      0,
      1 - Math.pow(dLEff / lightSpan, SCORE_CONFIG.curveExp)
    );

    const scoreHue = Math.round(SCORE_CONFIG.maxHue * sHue);
    const scoreChroma = Math.round(SCORE_CONFIG.maxChroma * sChroma);
    const scoreLight = Math.round(SCORE_CONFIG.maxLight * sLight);

    return {
      score: scoreHue + scoreChroma + scoreLight,
      scoreHue,
      scoreChroma,
      scoreLight,
      thetaDeg,
      dL,
      chromaDelta: Cg - Ct,
      targetLab: t,
      guessLab: g,
    };
  }

  function getRankInfo(totalScore) {
    if (totalScore >= 14000) {
      return { title: "伝説の名画マスター", next: null };
    }
    if (totalScore >= 13000) {
      return {
        title: "特級美術鑑定士",
        next: { title: "伝説の名画マスター", min: 14000 },
      };
    }
    if (totalScore >= 11000) {
      return {
        title: "屈指の名画コレクター",
        next: { title: "特級美術鑑定士", min: 13000 },
      };
    }
    if (totalScore >= 9000) {
      return {
        title: "エリート名画マニア",
        next: { title: "屈指の名画コレクター", min: 11000 },
      };
    }
    if (totalScore >= 7000) {
      return {
        title: "見習い鑑定士",
        next: { title: "エリート名画マニア", min: 9000 },
      };
    }
    return {
      title: "期待のルーキー",
      next: { title: "見習い鑑定士", min: 7000 },
    };
  }

  function fitCanvasSize(natW, natH, maxW = CANVAS_WIDTH, maxH = CANVAS_HEIGHT) {
    const safeW = natW > 0 ? natW : 600;
    const safeH = natH > 0 ? natH : 450;
    const scale = Math.min(maxW / safeW, maxH / safeH);
    return {
      w: Math.max(120, Math.round(safeW * scale)),
      h: Math.max(120, Math.round(safeH * scale)),
    };
  }

  function renderVisualRgbBars({
    guessRgb,
    targetRgb,
    trackBgsMap,
    diffBandsMap,
    targetPinsMap,
    thumbsMap,
    slidersMap,
  }) {
    const { r, g, b } = guessRgb;
    trackBgsMap.r.style.background = `linear-gradient(to right, rgb(0, ${g}, ${b}), rgb(255, ${g}, ${b}))`;
    trackBgsMap.g.style.background = `linear-gradient(to right, rgb(${r}, 0, ${b}), rgb(${r}, 255, ${b}))`;
    trackBgsMap.b.style.background = `linear-gradient(to right, rgb(${r}, ${g}, 0), rgb(${r}, ${g}, 255))`;

    for (const ch of ["r", "g", "b"]) {
      const gVal = guessRgb[ch];
      const tVal = targetRgb[ch];
      thumbsMap[ch].style.left = `calc(8px + (100% - 16px) * ${gVal / 255})`;
      if (slidersMap && slidersMap[ch]) {
        slidersMap[ch].value = String(gVal);
        slidersMap[ch].disabled = true;
      }
      targetPinsMap[ch].style.left = `calc(8px + (100% - 16px) * ${tVal / 255})`;
      targetPinsMap[ch].classList.remove("hidden");

      const lo = Math.min(gVal, tVal) / 255;
      const hi = Math.max(gVal, tVal) / 255;
      if (lo === hi) {
        diffBandsMap[ch].classList.add("hidden");
      } else {
        diffBandsMap[ch].style.left = `calc(8px + (100% - 16px) * ${lo})`;
        diffBandsMap[ch].style.width = `calc((100% - 16px) * ${hi - lo})`;
        diffBandsMap[ch].classList.remove("hidden");
      }
    }
  }

  // --- UI Synchronization ---
  function renderPaletteButtons() {
    paletteGrid.innerHTML = "";
    PALETTE_16.forEach((entry, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn";
      btn.style.backgroundColor = entry.hex;
      btn.title = `${entry.name} (${entry.hex})`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.setAttribute("aria-label", entry.name);
      btn.addEventListener("click", () => {
        if (state.phase !== "guessing") return;
        selectPaletteColor(idx);
      });
      paletteGrid.appendChild(btn);
    });
  }

  function syncPaletteHighlight() {
    Array.from(paletteGrid.children).forEach((el, idx) => {
      const sel = state.selectedPaletteIndex === idx;
      el.classList.toggle("is-selected", sel);
      el.setAttribute("aria-checked", String(sel));
    });
  }

  function updateSlidersAndPreview() {
    const { r, g, b } = state.guessRgb;

    trackBgs.r.style.background = `linear-gradient(to right, rgb(0, ${g}, ${b}), rgb(255, ${g}, ${b}))`;
    trackBgs.g.style.background = `linear-gradient(to right, rgb(${r}, 0, ${b}), rgb(${r}, 255, ${b}))`;
    trackBgs.b.style.background = `linear-gradient(to right, rgb(${r}, ${g}, 0), rgb(${r}, ${g}, 255))`;

    const channels = { r, g, b };
    for (const ch of ["r", "g", "b"]) {
      const val = channels[ch];
      sliders[ch].value = String(val);
      thumbs[ch].style.left = `calc(8px + (100% - 16px) * ${val / 255})`;
    }

    previewBar.style.backgroundColor = rgbStr(state.guessRgb);
  }

  function selectPaletteColor(idx) {
    const item = PALETTE_16[idx];
    if (!item) return;
    state.selectedPaletteIndex = idx;
    state.guessRgb = { ...item.rgb };
    syncPaletteHighlight();
    updateSlidersAndPreview();
  }

  function onSliderInput(ch, rawVal) {
    if (state.phase !== "guessing") return;
    const v = Math.min(255, Math.max(0, Number(rawVal) || 0));
    state.guessRgb[ch] = v;

    const exactMatch = PALETTE_16.findIndex(
      (p) =>
        p.rgb.r === state.guessRgb.r &&
        p.rgb.g === state.guessRgb.g &&
        p.rgb.b === state.guessRgb.b
    );
    state.selectedPaletteIndex = exactMatch >= 0 ? exactMatch : null;

    syncPaletteHighlight();
    updateSlidersAndPreview();
  }

  function updateHeader() {
    const qNum = Math.min(TOTAL_ROUNDS, state.roundIndex + 1);
    hudProgress.textContent =
      state.phase === "final"
        ? `${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`
        : `Q${qNum} / ${TOTAL_ROUNDS}`;

    const store = loadHistoryStore();
    const hasPlayed = store.history.length > 0 || store.bestTotal > 0;
    hudBest.textContent = hasPlayed
      ? `BEST ${store.bestTotal.toLocaleString()}`
      : "BEST ---";
  }

  function toGrayscaleCanvas(colorImage, w, h) {
    const grayImage = grayCtx.createImageData(w, h);
    const src = colorImage.data;
    const dst = grayImage.data;
    for (let i = 0; i < src.length; i += 4) {
      const lum = Math.round(
        0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]
      );
      dst[i] = lum;
      dst[i + 1] = lum;
      dst[i + 2] = lum;
      dst[i + 3] = src[i + 3];
    }
    grayCtx.putImageData(grayImage, 0, 0);
  }

  function resetToGuessingView() {
    screenFinal.classList.add("hidden");
    screenPlay.classList.remove("hidden", "is-revealed");
    screenPlay.classList.add("is-guessing");

    previewReveal.classList.add("hidden");
    previewGuess.classList.remove("hidden");

    stageHint.className = "guess-hint";
    stageHint.textContent = "ルーペの中心の色を当てよう";

    paletteGrid.classList.remove("is-locked");
    for (const ch of ["r", "g", "b"]) {
      sliders[ch].disabled = false;
      diffBands[ch].classList.add("hidden");
      targetPins[ch].classList.add("hidden");
    }

    state.selectedPaletteIndex = null;
    state.guessRgb = { r: 128, g: 128, b: 128 };
    syncPaletteHighlight();
    updateSlidersAndPreview();

    btnAction.textContent = "この色で決定";
    btnAction.disabled = true;
  }

  function prefetchNext() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.deck.length) return;
    loadPaintingImage(state.deck[nextIdx]).catch(() => {});
  }

  async function startRound() {
    const token = ++state.loadToken;
    state.phase = "loading";
    updateHeader();
    resetToGuessingView();

    loupeMarker.classList.add("hidden");
    stageLoading.classList.remove("hidden");
    grayCtx.clearRect(0, 0, canvasGray.width, canvasGray.height);
    colorCtx.clearRect(0, 0, canvasColor.width, canvasColor.height);

    while (true) {
      if (token !== state.loadToken) return;
      const painting = state.deck[state.roundIndex];
      artworkTitle.textContent = painting.title;

      try {
        const img = await loadPaintingImage(painting);
        if (token !== state.loadToken) return;

        const natW = img.naturalWidth || 600;
        const natH = img.naturalHeight || 450;
        const { w, h } = fitCanvasSize(natW, natH, CANVAS_WIDTH, CANVAS_HEIGHT);
        canvasColor.width = w;
        canvasColor.height = h;
        canvasGray.width = w;
        canvasGray.height = h;
        canvasColor.style.aspectRatio = `${w} / ${h}`;
        canvasGray.style.aspectRatio = `${w} / ${h}`;

        colorCtx.clearRect(0, 0, w, h);
        colorCtx.drawImage(img, 0, 0, w, h);
        const colorImage = colorCtx.getImageData(0, 0, w, h);

        const excludedHues = state.usedHues.slice(0, state.roundIndex);
        const pin = findPaintingPin(
          colorImage,
          w,
          h,
          painting,
          Math.random,
          excludedHues
        );

        if (!pin) {
          throw new Error(`No valid chromatic pin found for ${painting.id}`);
        }

        state.usedHues[state.roundIndex] = pin.hue;

        toGrayscaleCanvas(colorImage, w, h);
        loupeMarker.style.left = `${pin.x * 100}%`;
        loupeMarker.style.top = `${pin.y * 100}%`;
        loupeMarker.classList.remove("hidden");
        stageLoading.classList.add("hidden");

        recordRecentPaintingId(painting.id);

        state.currentPaintingData = {
          painting,
          pin,
        };
        state.phase = "guessing";
        btnAction.disabled = false;
        prefetchNext();
        return;
      } catch (_err) {
        if (token !== state.loadToken) return;
        if (state.nextFallbackIdx < state.shuffledPool.length) {
          state.deck[state.roundIndex] =
            state.shuffledPool[state.nextFallbackIdx++];
        } else {
          stageLoading.textContent =
            "名画の読み込みに失敗しました。再読み込みしてください。";
          return;
        }
      }
    }
  }

  function submitCurrentGuess() {
    if (state.phase !== "guessing" || !state.currentPaintingData) return;
    state.phase = "revealed";

    const { painting, pin } = state.currentPaintingData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = { ...state.guessRgb };
    const res = calculateScore(targetRgb, guessRgb);

    state.totalScore += res.score;
    state.history.push({
      id: painting.id,
      title: painting.title,
      artist: painting.artist,
      localUrl: painting.localUrl,
      remoteUrl: painting.remoteUrl,
      pin: { x: pin.x, y: pin.y },
      guessRgb,
      targetRgb,
      guessHex: rgbToHex(guessRgb),
      targetHex: rgbToHex(targetRgb),
      score: res.score,
    });

    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    artworkTitle.textContent = painting.title;
    stageHint.className = "reveal-tag";
    stageHint.textContent = painting.artist;

    previewGuess.classList.add("hidden");
    previewReveal.classList.remove("hidden");
    roundScoreNum.textContent = res.score.toLocaleString();
    badgePerfect.classList.toggle("hidden", res.score !== MAX_ROUND_SCORE);

    chipGuess.style.backgroundColor = rgbStr(guessRgb);
    chipGuess.style.color = getContrastTextColor(guessRgb);
    chipGuessVal.textContent = rgbToHex(guessRgb);

    chipTarget.style.backgroundColor = rgbStr(targetRgb);
    chipTarget.style.color = getContrastTextColor(targetRgb);
    chipTargetVal.textContent = rgbToHex(targetRgb);

    paletteGrid.classList.add("is-locked");
    renderVisualRgbBars({
      guessRgb,
      targetRgb,
      trackBgsMap: trackBgs,
      diffBandsMap: diffBands,
      targetPinsMap: targetPins,
      thumbsMap: thumbs,
      slidersMap: sliders,
    });

    btnAction.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次の問題へ →" : "最終結果を見る";
    btnAction.disabled = false;
  }

  // --- Final Result & SNS Share ---
  function scoreToEmojiBlocks(score) {
    let greens = 0;
    if (score >= 4800) greens = 5;
    else if (score >= 3800) greens = 4;
    else if (score >= 2600) greens = 3;
    else if (score >= 1400) greens = 2;
    else if (score >= 500) greens = 1;
    return "🟩".repeat(greens) + "⬜".repeat(5 - greens);
  }

  function getSharePublicUrl() {
    if (
      typeof window !== "undefined" &&
      window.location &&
      /^https:/i.test(window.location.protocol)
    ) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    return PUBLIC_URL;
  }

  function getPaintingEmoji(id) {
    const p = PAINTING_BY_ID.get(id);
    return (p && p.emoji) || "🎨";
  }

  function buildShareText(record) {
    const lines = [
      "Iro-Guesser -名画編-",
      `🏆 ${record.totalScore.toLocaleString()} / ${MAX_TOTAL_SCORE.toLocaleString()} pt【${record.rankTitle}】`,
    ];

    for (const item of record.rounds) {
      const emoji = getPaintingEmoji(item.id);
      const blocks = scoreToEmojiBlocks(item.score);
      const scoreLabel =
        item.score === MAX_ROUND_SCORE
          ? `${item.score.toLocaleString()} PERFECT!`
          : item.score.toLocaleString();
      lines.push(`${emoji} ${blocks} (${scoreLabel})`);
    }

    lines.push("#IroGuesser");
    lines.push(getSharePublicUrl());
    return lines.join("\n");
  }

  function updateNameWidthCounter() {
    const raw = inputPlayerName.value;
    const clamped = Ranking.clampDisplayWidth(raw, Ranking.MAX_NAME_WIDTH);
    if (clamped !== raw) {
      inputPlayerName.value = clamped;
    }
    const w = Ranking.getDisplayWidth(clamped);
    nameWidthCounter.textContent = `${w}/${Ranking.MAX_NAME_WIDTH}`;
  }

  function hideAllFinalRankingWraps() {
    rankingFormWrap.classList.add("hidden");
    rankingAutoWrap.classList.add("hidden");
    rankingLockedWrap.classList.add("hidden");
    rankingEncourageWrap.classList.add("hidden");
  }

  function applyFinalRankingLockedState() {
    hideAllFinalRankingWraps();
    rankingLockedText.textContent = Ranking.LOCKED_MESSAGE;
    rankingLockedWrap.classList.remove("hidden");
  }

  function resolvePaintingThumbUrl(item) {
    const p = PAINTING_BY_ID.get(item.id);
    return item.localUrl || (p && p.localUrl) || (p && p.remoteUrl) || "";
  }

  async function renderFinalScreen(record, isNewRecord) {
    state.phase = "final";
    state.latestRecord = record;
    state.rankingSubmittedThisRun = false;
    updateHeader();

    screenPlay.classList.add("hidden");
    screenFinal.classList.remove("hidden");
    copyFeedback.classList.add("hidden");

    badgeNewRecord.classList.toggle("hidden", !isNewRecord);
    finalTotal.textContent = record.totalScore.toLocaleString();
    const pct = Math.min(100, (record.totalScore / MAX_TOTAL_SCORE) * 100);
    finalBarFill.style.width = `${pct}%`;

    finalRankTitle.textContent = record.rankTitle;

    finalList.innerHTML = "";
    for (const item of record.rounds) {
      const row = document.createElement("div");
      row.className = "final-row";

      const artCol = document.createElement("div");
      artCol.className = "final-row-artwork";
      const thumbImg = document.createElement("img");
      thumbImg.className = "final-painting-thumb";
      thumbImg.src = resolvePaintingThumbUrl(item);
      thumbImg.alt = item.title;
      const nameEl = document.createElement("span");
      nameEl.className = "final-artwork-name";
      nameEl.textContent = item.title;
      artCol.append(thumbImg, nameEl);

      const joined = document.createElement("div");
      joined.className = "final-mini-joined";
      const gHalf = document.createElement("div");
      gHalf.style.backgroundColor = item.guessHex;
      const tHalf = document.createElement("div");
      tHalf.style.backgroundColor = item.targetHex;
      joined.append(gHalf, tHalf);

      const scoreEl = document.createElement("span");
      scoreEl.className = "final-row-score";
      scoreEl.textContent = `${item.score.toLocaleString()} pt`;

      row.append(artCol, joined, scoreEl);
      finalList.appendChild(row);
    }

    const shareText = buildShareText(record);
    btnShareX.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}`;
    btnCopyResult.dataset.shareText = shareText;

    // ウィークリー世界ランキング状態判定（満点10名ロック時はFirestore未アクセス）
    hideAllFinalRankingWraps();

    if (Ranking.getWeeklyLock()) {
      applyFinalRankingLockedState();
      return;
    }

    if (record.totalScore < Ranking.MIN_QUALIFY_SCORE) {
      rankingEncourageWrap.classList.remove("hidden");
      const needed = Ranking.MIN_QUALIFY_SCORE - record.totalScore;
      rankingEncourageText.textContent = `あと ${needed.toLocaleString()} pt で昇格＆世界ランク挑戦権！`;
      return;
    }

    const weekReg = Ranking.getWeeklyRegistration();
    const myPlayerId = Ranking.getPlayerId();
    if (!weekReg || weekReg.playerId !== myPlayerId) {
      rankingFormWrap.classList.remove("hidden");
      rankingSubmitStatus.classList.add("hidden");
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "世界ランクに登録";
      inputPlayerName.disabled = false;
      inputPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNameWidthCounter();
      return;
    }

    rankingAutoWrap.classList.remove("hidden");
    if (record.totalScore > weekReg.score) {
      rankingAutoText.textContent = "今週の世界ランキングを更新中...";
      const res = await Ranking.autoUpdateWeeklyRankingIfHigher({
        score: record.totalScore,
        title: record.rankTitle,
      });
      if (res.locked || res.reason === "week_locked") {
        applyFinalRankingLockedState();
        return;
      }
      if (res.ok && !res.skipped) {
        rankingAutoText.textContent = `今週の世界ランキングを更新しました！（登録名：${res.name}）`;
      } else {
        rankingAutoText.textContent =
          "通信エラーのため記録更新を送信できませんでした。";
      }
    } else {
      rankingAutoText.textContent = `今週の世界ランキング登録済み（登録名：${weekReg.name} ／ 最高 ${weekReg.score.toLocaleString()} pt）`;
    }
  }

  function finishGame() {
    const rank = getRankInfo(state.totalScore);
    const rounds = state.history.map((item) => ({
      id: item.id,
      title: item.title,
      artist: item.artist,
      localUrl: item.localUrl,
      pin: item.pin ? { x: item.pin.x, y: item.pin.y } : null,
      guessRgb: { ...item.guessRgb },
      targetRgb: { ...item.targetRgb },
      guessHex: item.guessHex,
      targetHex: item.targetHex,
      score: item.score,
    }));
    const gameEntry = {
      playedAt: Date.now(),
      totalScore: state.totalScore,
      rankTitle: rank.title,
      rounds,
    };
    const { isNewRecord } = recordCompletedGame(gameEntry);
    renderFinalScreen(gameEntry, isNewRecord);
  }

  function startNewGame() {
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    state.usedHues = [];
    state.latestRecord = null;
    const { deck, shuffledPool } = createRandomDeck();
    state.deck = deck;
    state.shuffledPool = shuffledPool;
    state.nextFallbackIdx = TOTAL_ROUNDS;
    startRound();
  }

  // --- Modals: 直近10ゲーム履歴（一覧＆詳細） & ウィークリー世界ランク ---
  function formatPlayedAt(ts) {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${mm}/${dd} ${hh}:${mi}`;
  }

  function resolveHistoryRound(rawRound) {
    const p = PAINTING_BY_ID.get(rawRound.id);
    const guessRgb = normalizeRgb(rawRound.guessRgb, rawRound.guessHex);
    const targetRgb = normalizeRgb(rawRound.targetRgb, rawRound.targetHex);
    const guessHex = rawRound.guessHex || rgbToHex(guessRgb);
    const targetHex = rawRound.targetHex || rgbToHex(targetRgb);
    const computed = calculateScore(targetRgb, guessRgb);
    const score =
      typeof rawRound.score === "number" && Number.isFinite(rawRound.score)
        ? Math.round(rawRound.score)
        : computed.score;
    const pin =
      rawRound.pin &&
      typeof rawRound.pin.x === "number" &&
      typeof rawRound.pin.y === "number"
        ? rawRound.pin
        : p && p.pins && p.pins[0]
          ? { x: p.pins[0].x, y: p.pins[0].y }
          : null;

    return {
      id: rawRound.id || "",
      title: rawRound.title || (p && p.title) || "---",
      artist: rawRound.artist || (p && p.artist) || "---",
      thumbUrl: resolvePaintingThumbUrl(rawRound),
      pin,
      guessRgb,
      targetRgb,
      guessHex,
      targetHex,
      score,
    };
  }

  function showHistoryListView() {
    historyDetailView.classList.add("hidden");
    historyList.classList.remove("hidden");
  }

  function openHistoryRoundDetail(rawRound) {
    const detail = resolveHistoryRound(rawRound);

    historyList.classList.add("hidden");
    historyDetailView.classList.remove("hidden");

    historyDetailImg.src = detail.thumbUrl;
    historyDetailImg.alt = `${detail.title}（${detail.artist}）`;
    if (detail.pin) {
      historyLoupeMarker.style.left = `${detail.pin.x * 100}%`;
      historyLoupeMarker.style.top = `${detail.pin.y * 100}%`;
      historyLoupeMarker.classList.remove("hidden");
    } else {
      historyLoupeMarker.classList.add("hidden");
    }

    historyDetailTitle.textContent = detail.title;
    historyDetailArtist.textContent = detail.artist;
    historyDetailScore.textContent = detail.score.toLocaleString();
    historyDetailPerfect.classList.toggle(
      "hidden",
      detail.score !== MAX_ROUND_SCORE
    );

    historyChipGuess.style.backgroundColor = rgbStr(detail.guessRgb);
    historyChipGuess.style.color = getContrastTextColor(detail.guessRgb);
    historyChipGuessVal.textContent = detail.guessHex;

    historyChipTarget.style.backgroundColor = rgbStr(detail.targetRgb);
    historyChipTarget.style.color = getContrastTextColor(detail.targetRgb);
    historyChipTargetVal.textContent = detail.targetHex;

    renderVisualRgbBars({
      guessRgb: detail.guessRgb,
      targetRgb: detail.targetRgb,
      trackBgsMap: historyTrackBgs,
      diffBandsMap: historyDiffBands,
      targetPinsMap: historyTargetPins,
      thumbsMap: historyThumbs,
      slidersMap: null,
    });
  }

  function renderHistoryModal() {
    showHistoryListView();
    const { history } = loadHistoryStore();
    historyList.innerHTML = "";

    if (!history || history.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ranking-empty";
      empty.textContent = "プレイ履歴がありません";
      historyList.appendChild(empty);
      return;
    }

    for (const game of history) {
      const card = document.createElement("div");
      card.className = "history-card";

      const head = document.createElement("div");
      head.className = "history-card-head";

      const dateEl = document.createElement("span");
      dateEl.className = "history-date";
      dateEl.textContent = formatPlayedAt(game.playedAt || Date.now());

      const right = document.createElement("div");
      right.className = "history-head-right";
      const rankPill = document.createElement("span");
      rankPill.className = "history-rank-pill";
      rankPill.textContent = game.rankTitle || "---";
      const totalEl = document.createElement("span");
      totalEl.className = "history-total";
      totalEl.textContent = `${Number(game.totalScore || 0).toLocaleString()} pt`;
      right.append(rankPill, totalEl);

      head.append(dateEl, right);

      const roundsWrap = document.createElement("div");
      roundsWrap.className = "history-rounds";

      for (const r of game.rounds || []) {
        const resolved = resolveHistoryRound(r);
        const rBtn = document.createElement("button");
        rBtn.type = "button";
        rBtn.className = "history-round-row";
        rBtn.setAttribute("aria-label", `${resolved.title} の答え合わせ詳細を見る`);

        const img = document.createElement("img");
        img.className = "history-painting-img";
        img.src = resolved.thumbUrl;
        img.alt = resolved.title;

        const nameEl = document.createElement("span");
        nameEl.className = "history-artwork-name";
        nameEl.textContent = resolved.title;

        const joined = document.createElement("div");
        joined.className = "history-mini-joined";
        const gHalf = document.createElement("div");
        gHalf.style.backgroundColor = resolved.guessHex;
        const tHalf = document.createElement("div");
        tHalf.style.backgroundColor = resolved.targetHex;
        joined.append(gHalf, tHalf);

        const sEl = document.createElement("span");
        sEl.className = "history-round-score";
        sEl.textContent = `${resolved.score.toLocaleString()} pt`;

        const chevron = document.createElement("span");
        chevron.className = "history-round-chevron";
        chevron.textContent = "›";
        chevron.setAttribute("aria-hidden", "true");

        rBtn.append(img, nameEl, joined, sEl, chevron);
        rBtn.addEventListener("click", () => {
          openHistoryRoundDetail(r);
        });
        roundsWrap.appendChild(rBtn);
      }

      card.append(head, roundsWrap);
      historyList.appendChild(card);
    }
  }

  function openHistoryModal() {
    renderHistoryModal();
    modalHistory.classList.remove("hidden");
  }

  function closeHistoryModal() {
    modalHistory.classList.add("hidden");
    showHistoryListView();
  }

  function renderRankingEntries(res) {
    const isLocked = Boolean(res && res.locked);
    if (isLocked) {
      rankingLockedBanner.textContent = Ranking.LOCKED_MESSAGE;
      rankingLockedBanner.classList.remove("hidden");
      if (state.phase === "final") {
        applyFinalRankingLockedState();
      }
    } else {
      rankingLockedBanner.classList.add("hidden");
    }

    if (!isLocked && res.mode === "local_demo") {
      rankingModeNote.textContent =
        "※Firebase未設定のためローカルプレビュー記録を表示中（firebase-config.js設定で世界共有に切替）";
      rankingModeNote.classList.remove("hidden");
    } else if (!isLocked && res.mode === "offline") {
      rankingModeNote.textContent =
        "※現在ランキングサーバーに接続できません（オフライン表示）";
      rankingModeNote.classList.remove("hidden");
    } else {
      rankingModeNote.classList.add("hidden");
    }

    rankingList.innerHTML = "";
    if (!res.entries || res.entries.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ranking-empty";
      empty.textContent = "今週のチャレンジャー募集中！";
      rankingList.appendChild(empty);
      return;
    }

    const myId = Ranking.getPlayerId();
    res.entries.forEach((entry, idx) => {
      const pos = idx + 1;
      const isSelf = entry.playerId && entry.playerId === myId;
      const row = document.createElement("div");
      row.className = `ranking-row${pos <= 3 ? ` rank-${pos}` : ""}${
        isSelf ? " is-self" : ""
      }`;

      const posEl = document.createElement("span");
      posEl.className = "ranking-pos";
      posEl.textContent =
        pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : `${pos}`;

      const userCol = document.createElement("div");
      userCol.className = "ranking-user-col";
      const nameEl = document.createElement("span");
      nameEl.className = "ranking-user-name";
      nameEl.textContent = entry.name;
      const titleEl = document.createElement("span");
      titleEl.className = "ranking-user-title";
      titleEl.textContent = entry.title;
      userCol.append(nameEl, titleEl);
      if (isSelf) {
        const youEl = document.createElement("span");
        youEl.className = "ranking-you-pill";
        youEl.textContent = "YOU";
        userCol.appendChild(youEl);
      }

      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      scoreEl.textContent = `${entry.score.toLocaleString()} pt`;

      row.append(posEl, userCol, scoreEl);
      rankingList.appendChild(row);
    });
  }

  function updateCountdownDisplay() {
    rankingCountdown.textContent = Ranking.getJstWeeklyCountdown();
  }

  async function openRankingModal(prefetchedResult = null) {
    modalRanking.classList.remove("hidden");
    updateCountdownDisplay();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdownDisplay, 1000);

    if (prefetchedResult) {
      renderRankingEntries(prefetchedResult);
      return;
    }

    rankingList.innerHTML = '<div class="ranking-empty">読み込み中...</div>';
    rankingLockedBanner.classList.add("hidden");
    rankingModeNote.classList.add("hidden");
    const res = await Ranking.fetchWeeklyRanking(false);
    renderRankingEntries(res);
  }

  function closeRankingModal() {
    modalRanking.classList.add("hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  // --- Event Listeners ---
  for (const ch of ["r", "g", "b"]) {
    sliders[ch].addEventListener("input", (e) => {
      onSliderInput(ch, e.target.value);
    });
  }

  btnAction.addEventListener("click", () => {
    if (state.phase === "guessing") {
      submitCurrentGuess();
    } else if (state.phase === "revealed") {
      if (state.roundIndex + 1 < TOTAL_ROUNDS) {
        state.roundIndex += 1;
        startRound();
      } else {
        finishGame();
      }
    }
  });

  btnPlayAgain.addEventListener("click", startNewGame);

  btnOpenHistory.addEventListener("click", openHistoryModal);
  btnCloseHistory.addEventListener("click", closeHistoryModal);
  btnHistoryBack.addEventListener("click", showHistoryListView);
  modalHistory.addEventListener("click", (e) => {
    if (e.target === modalHistory) closeHistoryModal();
  });

  btnOpenRanking.addEventListener("click", () => openRankingModal(null));
  btnCloseRanking.addEventListener("click", closeRankingModal);
  modalRanking.addEventListener("click", (e) => {
    if (e.target === modalRanking) closeRankingModal();
  });

  inputPlayerName.addEventListener("input", updateNameWidthCounter);

  btnSubmitRanking.addEventListener("click", async () => {
    if (state.rankingSubmittedThisRun || !state.latestRecord) return;
    const rawName = inputPlayerName.value;
    const safeName = Ranking.sanitizePlayerName(rawName);
    savePlayerName(safeName === "名無し" && !rawName.trim() ? "" : safeName);

    btnSubmitRanking.disabled = true;
    btnSubmitRanking.textContent = "登録中...";

    const res = await Ranking.submitWeeklyRanking({
      name: safeName,
      score: state.latestRecord.totalScore,
      title: state.latestRecord.rankTitle,
    });

    if (res.locked || res.reason === "week_locked") {
      state.rankingSubmittedThisRun = true;
      applyFinalRankingLockedState();
      openRankingModal(res);
      return;
    }

    if (res.ok) {
      state.rankingSubmittedThisRun = true;
      inputPlayerName.disabled = true;
      btnSubmitRanking.textContent = "登録済み";
      rankingSubmitStatus.textContent = res.ranked
        ? `今週の世界 ${res.rank} 位にランクインしました！`
        : "送信完了（今週のTOP10圏外でした）";
      rankingSubmitStatus.classList.remove("hidden");
      openRankingModal(res);
    } else {
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "世界ランクに登録";
      rankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      rankingSubmitStatus.classList.remove("hidden");
    }
  });

  btnCopyResult.addEventListener("click", async () => {
    const text = btnCopyResult.dataset.shareText || "";
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch (_err) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    copyFeedback.classList.remove("hidden");
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyFeedback.classList.add("hidden");
    }, 2200);
  });

  // Expose testable helpers
  Object.assign(window.IroGuesserPaintings, {
    PALETTE_16,
    SCORE_CONFIG,
    RECENT_PAINTINGS_MAX,
    createRandomDeck,
    calculateScore,
    buildShareText,
    getRankInfo,
    loadHistoryStore,
    recordCompletedGame,
    loadRecentPaintingIds,
    saveRecentPaintingIds,
    recordRecentPaintingId,
    renderFinalScreen,
    openHistoryModal,
    openHistoryRoundDetail,
    showHistoryListView,
    openRankingModal,
    fitCanvasSize,
    startRound,
  });

  // Boot directly into Q1 / 3
  renderPaletteButtons();
  startNewGame();
})();
