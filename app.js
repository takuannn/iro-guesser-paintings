(function () {
  "use strict";

  const TOTAL_ROUNDS = 3;
  const DUNGEON_FLOORS = 50;
  const DUNGEON_MAX_HP = 10; // ハート5個 × 半個単位(2) = 10
  const DUNGEON_RANK_QUALIFY_FLOORS = 10;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const NORMAL_BASE_MAX = 4500;
  const NORMAL_SPEED_MAX = 500;
  const NORMAL_SPEED_GRACE_SEC = 2.0;
  const NORMAL_SPEED_ZERO_SEC = 12.0;
  const NORMAL_RANK_QUALIFY_SCORE = 13000;
  const MAX_HISTORY_ITEMS = 10;
  const RECENT_PAINTINGS_MAX = 15;
  const SAMPLE_MAX_W = 600;
  const SAMPLE_MAX_H = 450;

  const HISTORY_STORAGE_KEY = "iroguesser_paintings_normal_v3_history";
  const RECENT_PAINTINGS_STORAGE_KEY = "iroguesser_paintings_normal_v3_recent_ids";
  const DUNGEON_HISTORY_STORAGE_KEY = "iroguesser_paintings_dungeon_history_v1";
  const PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_player_name";
  const LEGACY_DUNGEON_PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_dungeon_player_name";
  const LEGACY_PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_v2_player_name";
  const PERFECT_HEAL_TEXT = "❤︎ +0.5";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-paintings/";

  const HEART_FULL_PATH =
    "M12 20.35l-1.45-1.32C5.4 14.56 2 11.48 2 7.7 2 4.62 4.42 2.2 7.5 2.2c1.74 0 3.41.81 4.5 2.09C13.09 3.01 14.76 2.2 16.5 2.2 19.58 2.2 22 4.62 22 7.7c0 3.78-3.4 6.86-8.55 11.34L12 20.35z";
  const HEART_LEFT_HALF_PATH =
    "M12 20.35l-1.45-1.32C5.4 14.56 2 11.48 2 7.7 2 4.62 4.42 2.2 7.5 2.2c1.74 0 3.41.81 4.5 2.09L12 20.35z";

  const {
    PAINTINGS,
    loadPaintingImage,
    rgbToOklab,
    generateHue16Palette,
    shuffleFisherYates,
    getUniquePaintingPool,
    findPaintingPin,
  } = window.IroGuesserPaintings;

  const Ranking = window.IroGuesserRanking;
  const PAINTING_BY_ID = new Map(PAINTINGS.map((p) => [p.id, p]));

  // オフスクリーンサンプリング用Canvas（画面には描画せずゼロちらつきを維持）
  const sampleCanvas = document.createElement("canvas");
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  // DOM参照
  const appCard = document.getElementById("app-card");
  const hudProgressDots = document.getElementById("hud-progress-dots");
  const hudFloor = document.getElementById("hud-floor");
  const hudHearts = document.getElementById("hud-hearts");
  const hudBestVal = document.getElementById("hud-best-val");
  const btnModeToggle = document.getElementById("btn-mode-toggle");
  const btnOpenHistory = document.getElementById("btn-open-history");
  const btnOpenRanking = document.getElementById("btn-open-ranking");

  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");
  const screenDungeonFinal = document.getElementById("screen-dungeon-final");

  const paintingPinWrap = document.getElementById("painting-pin-wrap");
  const paintingImg = document.getElementById("painting-img");
  const stageLoading = document.getElementById("stage-loading");
  const loupeMarker = document.getElementById("loupe-marker");
  const paintingCaptionRow = document.getElementById("painting-caption-row");
  const artworkTitle = document.getElementById("artwork-title");
  const stageHint = document.getElementById("stage-hint");

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const revealScoreNormal = document.getElementById("reveal-score-normal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
  const pillBaseScore = document.getElementById("pill-base-score");
  const pillSpeedBonus = document.getElementById("pill-speed-bonus");
  const revealStatusDungeon = document.getElementById("reveal-status-dungeon");
  const dungeonPerfectBadge = document.getElementById("dungeon-perfect-badge");
  const dungeonHealBadge = document.getElementById("dungeon-heal-badge");
  const dungeonDamageBadge = document.getElementById("dungeon-damage-badge");
  const chipGuess = document.getElementById("chip-guess");
  const chipGuessVal = document.getElementById("chip-guess-val");
  const chipTarget = document.getElementById("chip-target");
  const chipTargetVal = document.getElementById("chip-target-val");
  const revealRingWrap = document.getElementById("reveal-ring-wrap");

  const paletteGrid = document.getElementById("palette-grid");
  const btnAction = document.getElementById("btn-action");

  // 通常リザルトDOM
  const badgeNewRecord = document.getElementById("badge-new-record");
  const finalTotal = document.getElementById("final-total");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalRankTitle = document.getElementById("final-rank-title");
  const finalList = document.getElementById("final-list");
  const normalRankingFormWrap = document.getElementById("normal-ranking-form-wrap");
  const normalRankingAutoWrap = document.getElementById("normal-ranking-auto-wrap");
  const normalRankingAutoText = document.getElementById("normal-ranking-auto-text");
  const normalRankingLockedWrap = document.getElementById("normal-ranking-locked-wrap");
  const normalRankingLockedText = document.getElementById("normal-ranking-locked-text");
  const normalRankingEncourageWrap = document.getElementById("normal-ranking-encourage-wrap");
  const normalRankingEncourageText = document.getElementById("normal-ranking-encourage-text");
  const inputNormalPlayerName = document.getElementById("input-normal-player-name");
  const normalNameWidthCounter = document.getElementById("normal-name-width-counter");
  const btnSubmitNormalRanking = document.getElementById("btn-submit-normal-ranking");
  const normalRankingSubmitStatus = document.getElementById("normal-ranking-submit-status");
  const btnStartDungeonCta = document.getElementById("btn-start-dungeon-cta");
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnShareX = document.getElementById("btn-share-x");

  // ダンジョンリザルトDOM
  const dungeonBadgeNewRecord = document.getElementById("dungeon-badge-new-record");
  const dungeonClearedNum = document.getElementById("dungeon-cleared-num");
  const dungeonClearComment = document.getElementById("dungeon-clear-comment");
  const dungeonResultHearts = document.getElementById("dungeon-result-hearts");
  const dungeonBarFill = document.getElementById("dungeon-bar-fill");
  const dungeonRankTitle = document.getElementById("dungeon-rank-title");
  const dungeonPerfectStat = document.getElementById("dungeon-perfect-stat");
  const dungeonDefeatCard = document.getElementById("dungeon-defeat-card");
  const dungeonDefeatDamage = document.getElementById("dungeon-defeat-damage");
  const dungeonDefeatImg = document.getElementById("dungeon-defeat-img");
  const dungeonDefeatTitle = document.getElementById("dungeon-defeat-title");
  const dungeonDefeatArtist = document.getElementById("dungeon-defeat-artist");
  const dungeonDefeatChipGuess = document.getElementById("dungeon-defeat-chip-guess");
  const dungeonDefeatChipTarget = document.getElementById("dungeon-defeat-chip-target");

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

  const btnBackNormal = document.getElementById("btn-back-normal");
  const btnDungeonRetry = document.getElementById("btn-dungeon-retry");
  const btnDungeonShareX = document.getElementById("btn-dungeon-share-x");
  const btnDungeonOpenHistory = document.getElementById("btn-dungeon-open-history");
  const btnDungeonOpenRanking = document.getElementById("btn-dungeon-open-ranking");

  // モード切替確認モーダルDOM
  const modalModeConfirm = document.getElementById("modal-mode-confirm");
  const modeConfirmMessage = document.getElementById("mode-confirm-message");
  const confirmModeNormal = document.getElementById("confirm-mode-normal");
  const confirmModeDungeon = document.getElementById("confirm-mode-dungeon");
  const confirmRuleRing = document.getElementById("confirm-rule-ring");
  const btnModeCancel = document.getElementById("btn-mode-cancel");
  const btnModeConfirm = document.getElementById("btn-mode-confirm");

  // 履歴＆ランキングモーダルDOM
  const modalHistory = document.getElementById("modal-history");
  const btnCloseHistory = document.getElementById("btn-close-history");
  const tabHistoryNormal = document.getElementById("tab-history-normal");
  const tabHistoryDungeon = document.getElementById("tab-history-dungeon");
  const historyList = document.getElementById("history-list");
  const historyDungeonFloorsView = document.getElementById("history-dungeon-floors-view");
  const btnDungeonFloorsBack = document.getElementById("btn-dungeon-floors-back");
  const historyDungeonRunSummary = document.getElementById("history-dungeon-run-summary");
  const historyDungeonFloorsList = document.getElementById("history-dungeon-floors-list");
  const historyDetailView = document.getElementById("history-detail-view");
  const btnHistoryBack = document.getElementById("btn-history-back");
  const historyPaintingPinWrap = document.getElementById("history-painting-pin-wrap");
  const historyDetailImg = document.getElementById("history-detail-img");
  const historyLoupeMarker = document.getElementById("history-loupe-marker");
  const historyDetailTitle = document.getElementById("history-detail-title");
  const historyDetailArtist = document.getElementById("history-detail-artist");
  const historyDetailNormalWrap = document.getElementById("history-detail-normal-wrap");
  const historyDetailScore = document.getElementById("history-detail-score");
  const historyDetailPerfect = document.getElementById("history-detail-perfect");
  const historyDetailBreakdown = document.getElementById("history-detail-breakdown");
  const historyPillBaseScore = document.getElementById("history-pill-base-score");
  const historyPillSpeedBonus = document.getElementById("history-pill-speed-bonus");
  const historyDetailDungeonWrap = document.getElementById("history-detail-dungeon-wrap");
  const historyDetailFloorTag = document.getElementById("history-detail-floor-tag");
  const historyDetailDungeonPerfect = document.getElementById("history-detail-dungeon-perfect");
  const historyDetailDungeonHeal = document.getElementById("history-detail-dungeon-heal");
  const historyDetailDungeonDamage = document.getElementById("history-detail-dungeon-damage");
  const historyChipGuess = document.getElementById("history-chip-guess");
  const historyChipGuessVal = document.getElementById("history-chip-guess-val");
  const historyChipTarget = document.getElementById("history-chip-target");
  const historyChipTargetVal = document.getElementById("history-chip-target-val");

  const modalRanking = document.getElementById("modal-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const tabRankingNormal = document.getElementById("tab-ranking-normal");
  const tabRankingDungeon = document.getElementById("tab-ranking-dungeon");
  const rankingCountdown = document.getElementById("ranking-countdown");
  const rankingLockedBanner = document.getElementById("ranking-locked-banner");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const rankingList = document.getElementById("ranking-list");

  let countdownTimer = null;

  const state = {
    mode: "normal", // "normal" | "dungeon"
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    deck: [],
    shuffledPool: [],
    nextFallbackIdx: TOTAL_ROUNDS,
    roundIndex: 0,
    totalScore: 0,
    hp: DUNGEON_MAX_HP,
    maxHp: DUNGEON_MAX_HP,
    perfectCount: 0,
    history: [],
    usedHues: [],
    paletteItems: [],
    selectedPaletteIndex: null,
    currentPaintingData: null,
    roundStartTime: 0,
    loadToken: 0,
    latestRecord: null,
    latestDungeonRecord: null,
    normalRankingSubmittedThisRun: false,
    rankingSubmittedThisRun: false,
    historyTab: "normal",
    rankingTab: "normal",
    rankingFetchToken: 0,
    selectedDungeonRun: null,
    detailSource: "normal_list", // "normal_list" | "dungeon_floors"
    pendingModeSwitch: null,
  };

  // --- ハート描画ユーティリティ（数値テキスト一切なし） ---
  function createHeartSvg(kind) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 22");
    svg.setAttribute("class", "heart-svg");
    svg.setAttribute("aria-hidden", "true");

    const base = document.createElementNS(ns, "path");
    base.setAttribute("d", HEART_FULL_PATH);
    base.setAttribute("fill", kind === "full" ? "#ef4444" : "#e2e8f0");
    svg.appendChild(base);

    if (kind === "half") {
      const half = document.createElementNS(ns, "path");
      half.setAttribute("d", HEART_LEFT_HALF_PATH);
      half.setAttribute("fill", "#ef4444");
      svg.appendChild(half);
    }

    const outline = document.createElementNS(ns, "path");
    outline.setAttribute("d", HEART_FULL_PATH);
    outline.setAttribute("fill", "none");
    outline.setAttribute("stroke", kind === "empty" ? "#94a3b8" : "#b91c1c");
    outline.setAttribute("stroke-width", "1.8");
    outline.setAttribute("stroke-linejoin", "round");
    svg.appendChild(outline);

    return svg;
  }

  function renderHearts(container, hp, maxHp = DUNGEON_MAX_HP) {
    if (!container) return;
    container.innerHTML = "";
    const safeHp = Math.max(0, Math.min(maxHp, Math.round(Number(hp) || 0)));
    const totalHearts = Math.max(1, Math.round(maxHp / 2));
    for (let i = 0; i < totalHearts; i++) {
      const rem = safeHp - i * 2;
      const kind = rem >= 2 ? "full" : rem === 1 ? "half" : "empty";
      container.appendChild(createHeartSvg(kind));
    }
  }

  function formatDamageText(stepDiff) {
    const diff = Math.max(0, Math.round(Number(stepDiff) || 0));
    if (diff <= 0) return "";
    return `❤︎ -${(diff / 2).toFixed(1)}`;
  }

  function encodeDungeonScore(clearedFloors, hp, allClear) {
    const floors = Math.max(0, Math.min(DUNGEON_FLOORS, Math.round(Number(clearedFloors) || 0)));
    const safeHp = Math.max(0, Math.min(DUNGEON_MAX_HP, Math.round(Number(hp) || 0)));
    if (allClear && floors >= DUNGEON_FLOORS && safeHp > 0) {
      return 5000 + safeHp * 10;
    }
    return Math.min(4900, floors * 100);
  }

  // --- 出題プール・Fisher-Yates抽選 ---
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

  function createDungeonDeck(options = {}) {
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const sourcePool = getUniquePaintingPool(options.pool || PAINTINGS);
    const targetCount = Math.max(
      1,
      Math.round(Number(options.count) || DUNGEON_FLOORS)
    );
    const firstPass = shuffleFisherYates(sourcePool, rng);
    const combined = [...firstPass];

    // 収録有効作品数が50未満の場合のみ1周完了後に再シャッフルで補完
    while (combined.length < targetCount && sourcePool.length > 0) {
      const nextPass = shuffleFisherYates(sourcePool, rng);
      if (
        nextPass.length > 1 &&
        combined.length > 0 &&
        nextPass[0].id === combined[combined.length - 1].id
      ) {
        const swapIdx = 1;
        const tmp = nextPass[0];
        nextPass[0] = nextPass[swapIdx];
        nextPass[swapIdx] = tmp;
      }
      combined.push(...nextPass);
    }

    return {
      deck: combined.slice(0, targetCount),
      shuffledPool: combined,
    };
  }

  // --- 直近10ゲーム履歴・ハイスコア永続化（通常 / ダンジョン分離） ---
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

  function loadDungeonHistoryStore() {
    const empty = {
      bestDungeonScore: 0,
      bestClearedFloors: 0,
      bestAllClear: false,
      history: [],
    };
    try {
      const raw = window.localStorage.getItem(DUNGEON_HISTORY_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        bestDungeonScore: Number(parsed && parsed.bestDungeonScore) || 0,
        bestClearedFloors: Number(parsed && parsed.bestClearedFloors) || 0,
        bestAllClear: Boolean(parsed && parsed.bestAllClear),
        history: Array.isArray(parsed && parsed.history)
          ? parsed.history.slice(0, MAX_HISTORY_ITEMS)
          : [],
      };
    } catch (_err) {
      return empty;
    }
  }

  function saveDungeonHistoryStore(store) {
    try {
      window.localStorage.setItem(
        DUNGEON_HISTORY_STORAGE_KEY,
        JSON.stringify({
          bestDungeonScore: store.bestDungeonScore,
          bestClearedFloors: store.bestClearedFloors,
          bestAllClear: Boolean(store.bestAllClear),
          history: store.history.slice(0, MAX_HISTORY_ITEMS),
        })
      );
    } catch (_err) {
      // ignore
    }
  }

  function recordCompletedDungeonRun(runEntry) {
    const store = loadDungeonHistoryStore();
    const hasPrior = store.history.length > 0 || store.bestDungeonScore > 0;
    const isNewRecord =
      (!hasPrior && runEntry.dungeonScore > 0) ||
      (hasPrior && runEntry.dungeonScore > store.bestDungeonScore);
    if (runEntry.dungeonScore > store.bestDungeonScore) {
      store.bestDungeonScore = runEntry.dungeonScore;
      store.bestClearedFloors = runEntry.clearedFloors;
      store.bestAllClear = Boolean(runEntry.allClear);
    }
    store.history = [runEntry, ...store.history].slice(0, MAX_HISTORY_ITEMS);
    saveDungeonHistoryStore(store);
    return { isNewRecord, bestDungeonScore: store.bestDungeonScore };
  }

  function loadSavedPlayerName() {
    try {
      return (
        window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_DUNGEON_PLAYER_NAME_STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_PLAYER_NAME_STORAGE_KEY) ||
        ""
      );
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

  // --- 色計算・採点ユーティリティ ---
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

  function calculateHueStepScore(hueIndex) {
    const k = ((Math.round(Number(hueIndex) || 0) % 16) + 16) % 16;
    const stepDiff = Math.min(k, 16 - k);
    const score = Math.max(20, 100 - stepDiff * 10);
    return { k, stepDiff, score };
  }

  function calculateNormalRoundScore(hueIndex, elapsedSec = 0) {
    const k = ((Math.round(Number(hueIndex) || 0) % 16) + 16) % 16;
    const stepDiff = Math.min(k, 16 - k);
    const baseScore = Math.max(500, NORMAL_BASE_MAX - stepDiff * 500);
    const safeElapsed = Math.max(
      0,
      Math.round((Number(elapsedSec) || 0) * 10) / 10
    );
    let timeFactor = 0.0;
    if (safeElapsed <= NORMAL_SPEED_GRACE_SEC) {
      timeFactor = 1.0;
    } else if (safeElapsed < NORMAL_SPEED_ZERO_SEC) {
      timeFactor =
        (NORMAL_SPEED_ZERO_SEC - safeElapsed) /
        (NORMAL_SPEED_ZERO_SEC - NORMAL_SPEED_GRACE_SEC);
    }
    const speedBonus = Math.round(
      NORMAL_SPEED_MAX * timeFactor * (baseScore / NORMAL_BASE_MAX)
    );
    const score = baseScore + speedBonus;
    return {
      k,
      stepDiff,
      elapsedSec: safeElapsed,
      baseScore,
      timeFactor,
      speedBonus,
      score,
      isPerfect: score === MAX_ROUND_SCORE,
    };
  }

  function applyBreakdownPills(baseEl, speedEl, detail) {
    if (!baseEl || !speedEl) return;
    const baseScore = Math.round(Number(detail.baseScore) || 0);
    const speedBonus = Math.max(0, Math.round(Number(detail.speedBonus) || 0));
    const elapsedSec = Math.max(
      0,
      Math.round((Number(detail.elapsedSec) || 0) * 10) / 10
    );
    const isExact = detail.stepDiff === 0 || baseScore >= NORMAL_BASE_MAX;

    baseEl.textContent = `色一致 ${baseScore.toLocaleString()}`;
    baseEl.classList.toggle("is-exact", isExact);

    if (speedBonus > 0) {
      speedEl.textContent = `速答 +${speedBonus.toLocaleString()} · ${elapsedSec.toFixed(
        1
      )}秒`;
      speedEl.classList.add("is-bonus");
    } else {
      speedEl.textContent = `${elapsedSec.toFixed(1)}秒`;
      speedEl.classList.remove("is-bonus");
    }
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

  function getDungeonRankInfo(clearedFloors, allClear = false) {
    const f = Math.max(0, Math.round(Number(clearedFloors) || 0));
    if (allClear || f >= DUNGEON_FLOORS) {
      return { title: "伝説の名画マスター" };
    }
    if (f >= 35) return { title: "特級美術鑑定士" };
    if (f >= 25) return { title: "屈指の名画コレクター" };
    if (f >= 15) return { title: "エリート名画マニア" };
    if (f >= 8) return { title: "見習い鑑定士" };
    return { title: "期待のルーキー" };
  }

  function fitCanvasSize(natW, natH, maxW = SAMPLE_MAX_W, maxH = SAMPLE_MAX_H) {
    const safeW = natW > 0 ? natW : 600;
    const safeH = natH > 0 ? natH : 450;
    const scale = Math.min(maxW / safeW, maxH / safeH);
    return {
      w: Math.max(120, Math.round(safeW * scale)),
      h: Math.max(120, Math.round(safeH * scale)),
    };
  }

  // --- 16色採点リングSVG描画 ---
  function renderHue16Ring(
    container,
    paletteItems,
    chosenK,
    stepDiff,
    options = {}
  ) {
    if (!container) return;
    const SVG_NS = "http://www.w3.org/2000/svg";
    const itemsByK = new Array(16).fill(null);
    if (Array.isArray(paletteItems)) {
      paletteItems.forEach((item) => {
        if (item && typeof item.k === "number" && item.k >= 0 && item.k < 16) {
          itemsByK[item.k] = item;
        }
      });
    }

    const normChosenK = ((Math.round(Number(chosenK) || 0) % 16) + 16) % 16;
    const normDiff = Math.min(normChosenK, 16 - normChosenK);
    const diff =
      typeof stepDiff === "number" && stepDiff >= 0
        ? Math.min(8, Math.round(stepDiff))
        : normDiff;

    const cx = 38;
    const cy = 38;
    const ringR = 29;
    const arcR = 22.5;
    const posOf = (k, r) => {
      const angle = -Math.PI / 2 + k * (Math.PI / 8);
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      };
    };

    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "hue-ring-svg");
    svg.setAttribute("viewBox", "0 0 76 76");
    svg.setAttribute("aria-hidden", "true");
    svg.dataset.stepDiff = String(diff);
    svg.dataset.chosenK = String(normChosenK);

    // ベースリング線
    const track = document.createElementNS(SVG_NS, "circle");
    track.setAttribute("cx", String(cx));
    track.setAttribute("cy", String(cy));
    track.setAttribute("r", String(ringR));
    track.setAttribute("fill", "none");
    track.setAttribute("stroke", "#e2e8f0");
    track.setAttribute("stroke-width", "1");
    svg.appendChild(track);

    // 最短経路アーク（正解12時 → 選択位置）
    if (diff > 0 && normChosenK !== 0) {
      const startPt = posOf(0, arcR);
      const endPt = posOf(normChosenK, arcR);
      const sweepFlag = normChosenK <= 8 ? 1 : 0;
      const arc = document.createElementNS(SVG_NS, "path");
      arc.setAttribute(
        "d",
        `M ${startPt.x.toFixed(2)} ${startPt.y.toFixed(
          2
        )} A ${arcR} ${arcR} 0 0 ${sweepFlag} ${endPt.x.toFixed(
          2
        )} ${endPt.y.toFixed(2)}`
      );
      arc.setAttribute("fill", "none");
      arc.setAttribute("stroke", "#1e293b");
      arc.setAttribute("stroke-width", "2.2");
      arc.setAttribute("stroke-linecap", "round");
      arc.setAttribute("data-ring-arc", "1");
      svg.appendChild(arc);
    }

    // 通常ドット（k=0と選択ドット以外）
    for (let k = 0; k < 16; k += 1) {
      if (k === 0 || (diff > 0 && k === normChosenK)) continue;
      const item = itemsByK[k];
      const pt = posOf(k, ringR);
      const dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", pt.x.toFixed(2));
      dot.setAttribute("cy", pt.y.toFixed(2));
      dot.setAttribute("r", "3.7");
      dot.setAttribute("fill", item ? item.hex : "#cbd5e1");
      dot.setAttribute("stroke", "rgba(15, 23, 42, 0.28)");
      dot.setAttribute("stroke-width", "0.7");
      dot.setAttribute("data-ring-k", String(k));
      svg.appendChild(dot);
    }

    // 選択色ドット強調（不正解時）
    if (diff > 0 && normChosenK !== 0) {
      const chosenItem = itemsByK[normChosenK];
      const pt = posOf(normChosenK, ringR);
      const halo = document.createElementNS(SVG_NS, "circle");
      halo.setAttribute("cx", pt.x.toFixed(2));
      halo.setAttribute("cy", pt.y.toFixed(2));
      halo.setAttribute("r", "6.2");
      halo.setAttribute("fill", "#ffffff");
      svg.appendChild(halo);

      const cDot = document.createElementNS(SVG_NS, "circle");
      cDot.setAttribute("cx", pt.x.toFixed(2));
      cDot.setAttribute("cy", pt.y.toFixed(2));
      cDot.setAttribute("r", "4.9");
      cDot.setAttribute("fill", chosenItem ? chosenItem.hex : "#64748b");
      cDot.setAttribute("stroke", "#0f172a");
      cDot.setAttribute("stroke-width", "1.5");
      cDot.setAttribute("data-ring-k", String(normChosenK));
      cDot.setAttribute("data-ring-chosen", "1");
      svg.appendChild(cDot);
    }

    // 正解色ドット（12時位置固定・白＋ダークグレー枠＋チェックマーク）
    {
      const ansItem = itemsByK[0];
      const pt = posOf(0, ringR);
      const halo = document.createElementNS(SVG_NS, "circle");
      halo.setAttribute("cx", pt.x.toFixed(2));
      halo.setAttribute("cy", pt.y.toFixed(2));
      halo.setAttribute("r", "6.9");
      halo.setAttribute("fill", "#ffffff");
      svg.appendChild(halo);

      const ansDot = document.createElementNS(SVG_NS, "circle");
      ansDot.setAttribute("cx", pt.x.toFixed(2));
      ansDot.setAttribute("cy", pt.y.toFixed(2));
      ansDot.setAttribute("r", "5.5");
      ansDot.setAttribute("fill", ansItem ? ansItem.hex : "#ef4444");
      ansDot.setAttribute("stroke", "#1E293B");
      ansDot.setAttribute("stroke-width", "1.5");
      ansDot.setAttribute("data-ring-k", "0");
      ansDot.setAttribute("data-ring-answer", "1");
      svg.appendChild(ansDot);

      const checkColor =
        ansItem && ansItem.rgb ? getContrastTextColor(ansItem.rgb) : "#ffffff";
      const check = document.createElementNS(SVG_NS, "path");
      check.setAttribute(
        "d",
        `M ${(pt.x - 2.3).toFixed(2)} ${(pt.y + 0.1).toFixed(2)} L ${(
          pt.x - 0.6
        ).toFixed(2)} ${(pt.y + 1.8).toFixed(2)} L ${(pt.x + 2.5).toFixed(
          2
        )} ${(pt.y - 1.7).toFixed(2)}`
      );
      check.setAttribute("fill", "none");
      check.setAttribute("stroke", checkColor);
      check.setAttribute("stroke-width", "1.4");
      check.setAttribute("stroke-linecap", "round");
      check.setAttribute("stroke-linejoin", "round");
      svg.appendChild(check);
    }

    // 中央ラベル
    const label = document.createElementNS(SVG_NS, "text");
    label.setAttribute("x", String(cx));
    label.setAttribute("y", String(cy));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("dominant-baseline", "central");
    const customLabel =
      typeof options.centerLabel === "string" ? options.centerLabel : null;
    if (customLabel !== null) {
      label.textContent = customLabel;
      label.setAttribute("fill", "#0f172a");
      label.setAttribute("font-size", "9.5");
      label.setAttribute("font-weight", "800");
    } else if (diff === 0) {
      label.textContent = "±0";
      label.setAttribute("fill", "#059669");
      label.setAttribute("font-size", "12");
      label.setAttribute("font-weight", "900");
    } else {
      label.textContent = `ズレ ${diff}`;
      label.setAttribute("fill", "#0f172a");
      label.setAttribute("font-size", "9.5");
      label.setAttribute("font-weight", "800");
    }
    svg.appendChild(label);

    container.innerHTML = "";
    container.appendChild(svg);
  }

  // --- UI同期 ---
  function syncModeToggleButton() {
    const isDungeon = state.mode === "dungeon";
    if (isDungeon) {
      btnModeToggle.textContent = "ダンジョン ⇄";
      btnModeToggle.className = "mode-toggle-btn is-dungeon";
      btnModeToggle.setAttribute("aria-label", "ノーマルモードへ切り替える");
    } else {
      btnModeToggle.textContent = "ノーマル ⇄";
      btnModeToggle.className = "mode-toggle-btn is-normal";
      btnModeToggle.setAttribute("aria-label", "ダンジョンモードへ切り替える");
    }
  }

  function updateHeader() {
    syncModeToggleButton();
    const isFinal = state.phase === "final";

    if (state.mode === "dungeon") {
      hudProgressDots.classList.add("hidden");
      if (isFinal) {
        hudFloor.classList.add("hidden");
        hudHearts.classList.add("hidden");
        hudHearts.innerHTML = "";
      } else {
        const floorNum = Math.min(DUNGEON_FLOORS, state.roundIndex + 1);
        hudFloor.textContent = `${floorNum}F / ${DUNGEON_FLOORS}F`;
        hudFloor.classList.remove("hidden");
        hudHearts.classList.remove("hidden");
        renderHearts(hudHearts, state.hp, state.maxHp);
      }

      const dStore = loadDungeonHistoryStore();
      const hasDungeonPlayed =
        dStore.history.length > 0 || dStore.bestDungeonScore > 0;
      if (!hasDungeonPlayed) {
        hudBestVal.textContent = "---";
      } else if (dStore.bestDungeonScore >= 5000 || dStore.bestAllClear) {
        hudBestVal.textContent = "50F";
      } else {
        hudBestVal.textContent = `${dStore.bestClearedFloors}F`;
      }
      return;
    }

    hudFloor.classList.add("hidden");
    hudHearts.classList.add("hidden");
    hudHearts.innerHTML = "";

    if (isFinal) {
      hudProgressDots.classList.add("hidden");
    } else {
      hudProgressDots.classList.remove("hidden");
      const dots = hudProgressDots.querySelectorAll(".progress-dot");
      dots.forEach((dot, idx) => {
        dot.classList.toggle("is-done", idx < state.roundIndex);
        dot.classList.toggle("is-active", idx === state.roundIndex);
      });
    }

    const store = loadHistoryStore();
    const hasPlayed = store.history.length > 0 || store.bestTotal > 0;
    hudBestVal.textContent = hasPlayed
      ? store.bestTotal.toLocaleString()
      : "---";
  }

  function renderPaletteButtons() {
    paletteGrid.innerHTML = "";
    paletteGrid.classList.remove("is-revealed");

    state.paletteItems.forEach((entry, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn";
      btn.style.backgroundColor = entry.hex;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.setAttribute("aria-label", `候補色 ${idx + 1}`);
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

  function selectPaletteColor(idx) {
    const item = state.paletteItems[idx];
    if (!item) return;
    state.selectedPaletteIndex = idx;
    syncPaletteHighlight();
    previewBar.style.backgroundColor = item.hex;
    btnAction.textContent = "決定";
    btnAction.disabled = false;
  }

  function resetToGuessingView() {
    appCard.classList.remove("is-final");
    screenFinal.classList.add("hidden");
    screenDungeonFinal.classList.add("hidden");
    screenPlay.classList.remove("hidden", "is-revealed");
    screenPlay.classList.add("is-guessing");

    // ゼロちらつき保証：即座に非表示＆モノトーン状態にリセット
    paintingImg.classList.remove("is-ready");
    loupeMarker.classList.add("hidden");

    previewReveal.classList.add("hidden");
    previewGuess.classList.remove("hidden");
    previewBar.style.backgroundColor = "#e2e8f0";

    artworkTitle.textContent = "";
    artworkTitle.classList.add("hidden");
    paintingCaptionRow.classList.add("is-centered");
    stageHint.className = "guess-hint";
    stageHint.textContent = "ルーペの中心の色を当てよう";
    stageHint.classList.remove("hidden");

    state.paletteItems = [];
    state.selectedPaletteIndex = null;
    state.roundStartTime = 0;
    paletteGrid.innerHTML = "";
    paletteGrid.classList.remove("is-revealed");
    revealRingWrap.innerHTML = "";

    btnAction.textContent = "色を選択してください";
    btnAction.disabled = true;
  }

  function prefetchNext() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.deck.length) return;
    loadPaintingImage(state.deck[nextIdx]).catch(() => {});
  }

  function waitImageReady(imgEl, srcUrl) {
    return new Promise((resolve, reject) => {
      if (
        imgEl.getAttribute("src") === srcUrl &&
        imgEl.complete &&
        imgEl.naturalWidth > 0
      ) {
        if (typeof imgEl.decode === "function") {
          imgEl.decode().then(resolve, resolve);
        } else {
          resolve();
        }
        return;
      }
      const onLoad = () => {
        cleanup();
        if (typeof imgEl.decode === "function") {
          imgEl.decode().then(resolve, resolve);
        } else {
          resolve();
        }
      };
      const onError = () => {
        cleanup();
        reject(new Error("Failed to decode painting image"));
      };
      const cleanup = () => {
        imgEl.removeEventListener("load", onLoad);
        imgEl.removeEventListener("error", onError);
      };
      imgEl.addEventListener("load", onLoad);
      imgEl.addEventListener("error", onError);
      imgEl.src = srcUrl;
    });
  }

  async function startRound() {
    const token = ++state.loadToken;
    state.phase = "loading";
    updateHeader();
    resetToGuessingView();
    stageLoading.textContent = "名画を読み込み中...";
    stageLoading.classList.remove("hidden");

    while (true) {
      if (token !== state.loadToken) return;
      const painting = state.deck[state.roundIndex];

      try {
        const loadedImg = await loadPaintingImage(painting);
        if (token !== state.loadToken) return;

        const natW = loadedImg.naturalWidth || 600;
        const natH = loadedImg.naturalHeight || 450;
        const { w, h } = fitCanvasSize(natW, natH, SAMPLE_MAX_W, SAMPLE_MAX_H);
        sampleCanvas.width = w;
        sampleCanvas.height = h;
        sampleCtx.clearRect(0, 0, w, h);
        sampleCtx.drawImage(loadedImg, 0, 0, w, h);
        const colorImage = sampleCtx.getImageData(0, 0, w, h);

        const excludedHues =
          state.mode === "dungeon"
            ? state.roundIndex > 0 && state.usedHues[state.roundIndex - 1]
              ? [state.usedHues[state.roundIndex - 1]]
              : []
            : state.usedHues.slice(0, state.roundIndex);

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

        const paletteItems = generateHue16Palette(pin.rgb, Math.random);
        const ar = natW / natH;
        paintingPinWrap.style.setProperty("--art-ar-num", String(ar));

        // モノトーンかつopacity:0の状態で完全にデコード完了を待つ
        await waitImageReady(paintingImg, loadedImg.src);
        if (token !== state.loadToken) return;

        state.usedHues[state.roundIndex] = pin.hue;
        state.paletteItems = paletteItems;
        state.currentPaintingData = {
          painting,
          pin,
          ar,
        };

        renderPaletteButtons();
        loupeMarker.style.left = `${pin.x * 100}%`;
        loupeMarker.style.top = `${pin.y * 100}%`;
        stageLoading.classList.add("hidden");

        // モノトーン状態で描画準備完了後に安全に可視化
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (token !== state.loadToken) return;
            paintingImg.classList.add("is-ready");
            loupeMarker.classList.remove("hidden");
            if (state.mode === "normal") {
              recordRecentPaintingId(painting.id);
            }
            state.roundStartTime = performance.now();
            state.phase = "guessing";
            prefetchNext();
          });
        });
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

  function submitCurrentGuess(options = {}) {
    if (
      state.phase !== "guessing" ||
      !state.currentPaintingData ||
      state.selectedPaletteIndex === null
    ) {
      return;
    }

    const chosenIdx = state.selectedPaletteIndex;
    const chosenItem = state.paletteItems[chosenIdx];
    if (!chosenItem) return;

    state.phase = "revealed";
    const { painting, pin, ar } = state.currentPaintingData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = { ...chosenItem.rgb };
    const rawElapsedSec =
      typeof options.elapsedSec === "number" && Number.isFinite(options.elapsedSec)
        ? Math.max(0, options.elapsedSec)
        : state.roundStartTime > 0
          ? Math.max(0, (performance.now() - state.roundStartTime) / 1000)
          : 0;
    const normalCalc = calculateNormalRoundScore(chosenItem.k, rawElapsedSec);
    const { stepDiff, baseScore, speedBonus, elapsedSec, score, isPerfect } =
      normalCalc;

    const floorNum = state.roundIndex + 1;
    let damageText = "";

    if (state.mode === "dungeon") {
      if (stepDiff === 0) {
        state.perfectCount += 1;
        // パーフェクト時は ❤︎ +0.5（半個分）回復。ただし最大5個（内部値10）まで
        state.hp = Math.min(state.maxHp, state.hp + 1);
      } else {
        state.hp = Math.max(0, state.hp - stepDiff);
        damageText = formatDamageText(stepDiff);
      }
      updateHeader();
    } else {
      state.totalScore += score;
    }

    state.history.push({
      floor: floorNum,
      id: painting.id,
      title: painting.title,
      artist: painting.artist,
      localUrl: painting.localUrl,
      remoteUrl: painting.remoteUrl,
      ar,
      pin: { x: pin.x, y: pin.y },
      guessRgb,
      targetRgb,
      guessHex: rgbToHex(guessRgb),
      targetHex: rgbToHex(targetRgb),
      stepDiff,
      baseScore,
      speedBonus,
      elapsedSec,
      damageText,
      score,
    });

    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    paintingCaptionRow.classList.remove("is-centered");
    artworkTitle.innerHTML = "";
    artworkTitle.appendChild(document.createTextNode(painting.title));
    const artistInline = document.createElement("span");
    artistInline.className = "artwork-artist-inline";
    artistInline.textContent = `/ ${painting.artist}`;
    artworkTitle.appendChild(artistInline);
    artworkTitle.classList.remove("hidden");
    stageHint.classList.add("hidden");

    previewGuess.classList.add("hidden");
    previewReveal.classList.remove("hidden");

    if (state.mode === "dungeon") {
      revealScoreNormal.classList.add("hidden");
      revealStatusDungeon.classList.remove("hidden");
      if (stepDiff === 0) {
        dungeonPerfectBadge.classList.remove("hidden");
        dungeonHealBadge.textContent = PERFECT_HEAL_TEXT;
        dungeonHealBadge.classList.remove("hidden");
        dungeonDamageBadge.classList.add("hidden");
      } else {
        dungeonPerfectBadge.classList.add("hidden");
        dungeonHealBadge.classList.add("hidden");
        dungeonDamageBadge.textContent = damageText;
        dungeonDamageBadge.classList.remove("hidden");
      }
    } else {
      revealStatusDungeon.classList.add("hidden");
      revealScoreNormal.classList.remove("hidden");
      roundScoreNum.textContent = score.toLocaleString();
      badgePerfect.classList.toggle("hidden", !isPerfect);
      applyBreakdownPills(pillBaseScore, pillSpeedBonus, {
        baseScore,
        speedBonus,
        elapsedSec,
        stepDiff,
      });
    }

    chipGuess.style.backgroundColor = rgbStr(guessRgb);
    chipGuess.style.color = getContrastTextColor(guessRgb);
    chipGuessVal.textContent = rgbToHex(guessRgb);

    chipTarget.style.backgroundColor = rgbStr(targetRgb);
    chipTarget.style.color = getContrastTextColor(targetRgb);
    chipTargetVal.textContent = rgbToHex(targetRgb);

    renderHue16Ring(revealRingWrap, state.paletteItems, chosenItem.k, stepDiff);

    // 16色パレット上に正解・選択ハイライトを表示してロック
    paletteGrid.classList.add("is-revealed");
    Array.from(paletteGrid.children).forEach((btn, idx) => {
      const item = state.paletteItems[idx];
      btn.disabled = true;
      btn.classList.remove("is-selected");
      btn.innerHTML = "";
      if (item && item.k === 0) {
        btn.classList.add("is-answer");
        const check = document.createElement("span");
        check.className = "palette-badge-check";
        check.textContent = "✓";
        btn.appendChild(check);
      } else if (idx === chosenIdx) {
        btn.classList.add("is-wrong-choice");
        const picked = document.createElement("span");
        picked.className = "palette-badge-picked";
        picked.textContent = "選択";
        btn.appendChild(picked);
      }
    });

    if (state.mode === "dungeon") {
      if (state.hp <= 0 || state.roundIndex + 1 >= DUNGEON_FLOORS) {
        btnAction.textContent = "最終結果";
      } else {
        btnAction.textContent = "次へ";
      }
    } else {
      btnAction.textContent =
        state.roundIndex + 1 < TOTAL_ROUNDS ? "次へ" : "最終結果";
    }
    btnAction.disabled = false;
  }

  // --- SNSシェア・URL共通 ---
  function scoreToEmojiBlocks(score) {
    let greens = 0;
    if (score >= 4800) greens = 5;
    else if (score >= 4000) greens = 4;
    else if (score >= 3000) greens = 3;
    else if (score >= 2000) greens = 2;
    else greens = 1;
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
      "Iro-Guesser -名画編-【ノーマルモード】",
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

  function buildDungeonShareText(record) {
    const rankTitle =
      record.rankTitle ||
      getDungeonRankInfo(record.clearedFloors, record.allClear).title;

    if (record.allClear) {
      return [
        "Iro-Guesser -名画編-【ダンジョンモード】",
        `50F / 50F ALL CLEAR!【${rankTitle}】`,
        `✨ PERFECT: ${record.perfectCount} / ${DUNGEON_FLOORS}`,
        "#IroGuesser",
        getSharePublicUrl(),
      ].join("\n");
    }

    const defeat = record.defeatRound || {};
    const emoji = getPaintingEmoji(defeat.id);
    const defeatTitle = defeat.title || "---";
    return [
      "Iro-Guesser -名画編-【ダンジョンモード】",
      `${record.clearedFloors}F / ${DUNGEON_FLOORS}F【${rankTitle}】`,
      `✨ PERFECT: ${record.perfectCount}回 ／ 最終問題: ${emoji}${defeatTitle}`,
      "#IroGuesser",
      getSharePublicUrl(),
    ].join("\n");
  }

  function resolvePaintingThumbUrl(item) {
    const p = item && item.id ? PAINTING_BY_ID.get(item.id) : null;
    return (
      (item && item.localUrl) ||
      (p && p.localUrl) ||
      (p && p.remoteUrl) ||
      ""
    );
  }

  // --- 通常モード最終リザルト ＆ ウィークリー世界ランキング連動 ---
  function updateNormalNameWidthCounter() {
    const raw = inputNormalPlayerName.value;
    const clamped = Ranking.clampDisplayWidth(raw, Ranking.MAX_NAME_WIDTH);
    if (clamped !== raw) {
      inputNormalPlayerName.value = clamped;
    }
    const w = Ranking.getDisplayWidth(clamped);
    normalNameWidthCounter.textContent = `${w}/${Ranking.MAX_NAME_WIDTH}`;
  }

  function hideAllNormalFinalRankingWraps() {
    normalRankingFormWrap.classList.add("hidden");
    normalRankingAutoWrap.classList.add("hidden");
    normalRankingLockedWrap.classList.add("hidden");
    normalRankingEncourageWrap.classList.add("hidden");
  }

  function applyNormalFinalRankingLockedState() {
    hideAllNormalFinalRankingWraps();
    normalRankingLockedText.textContent = Ranking.getLockedMessage("normal");
    normalRankingLockedWrap.classList.remove("hidden");
  }

  async function renderFinalScreen(record, isNewRecord) {
    state.mode = "normal";
    state.phase = "final";
    state.latestRecord = record;
    state.normalRankingSubmittedThisRun = false;
    updateHeader();

    appCard.classList.add("is-final");
    screenPlay.classList.add("hidden");
    screenDungeonFinal.classList.add("hidden");
    screenFinal.classList.remove("hidden");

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
    btnShareX.dataset.shareText = shareText;

    hideAllNormalFinalRankingWraps();

    if (Ranking.getWeeklyLock(undefined, "normal")) {
      applyNormalFinalRankingLockedState();
      return;
    }

    if (record.totalScore < NORMAL_RANK_QUALIFY_SCORE) {
      normalRankingEncourageWrap.classList.remove("hidden");
      const needed = Math.max(
        1,
        NORMAL_RANK_QUALIFY_SCORE - record.totalScore
      );
      normalRankingEncourageText.textContent = `あと ${needed.toLocaleString()} pt で昇格＆世界ランク挑戦権！`;
      return;
    }

    const weekReg = Ranking.getWeeklyRegistration(undefined, "normal");
    const myPlayerId = Ranking.getPlayerId();
    if (!weekReg || weekReg.playerId !== myPlayerId) {
      normalRankingFormWrap.classList.remove("hidden");
      normalRankingSubmitStatus.classList.add("hidden");
      btnSubmitNormalRanking.disabled = false;
      btnSubmitNormalRanking.textContent = "ランキングに登録";
      inputNormalPlayerName.disabled = false;
      inputNormalPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNormalNameWidthCounter();
      return;
    }

    normalRankingAutoWrap.classList.remove("hidden");
    if (record.totalScore > weekReg.score) {
      normalRankingAutoText.textContent = "今週の世界ランキングを更新中...";
      const res = await Ranking.autoUpdateWeeklyRankingIfHigher({
        mode: "normal",
        score: record.totalScore,
        title: record.rankTitle,
      });
      if (res.locked || res.reason === "week_locked") {
        applyNormalFinalRankingLockedState();
        return;
      }
      if (res.ok && !res.skipped) {
        normalRankingAutoText.textContent = `今週の世界ランキングを更新しました！（登録名：${res.name}）`;
      } else {
        normalRankingAutoText.textContent =
          "通信エラーのため記録更新を送信できませんでした。";
      }
    } else {
      normalRankingAutoText.textContent = `今週の世界ランキング登録済み（登録名：${
        weekReg.name
      } ／ 最高 ${Number(weekReg.score || 0).toLocaleString()} pt）`;
    }
  }

  function finishGame() {
    const rank = getRankInfo(state.totalScore);
    const rounds = state.history.map((item) => ({
      id: item.id,
      title: item.title,
      artist: item.artist,
      localUrl: item.localUrl,
      ar: item.ar,
      pin: item.pin ? { x: item.pin.x, y: item.pin.y } : null,
      guessRgb: { ...item.guessRgb },
      targetRgb: { ...item.targetRgb },
      guessHex: item.guessHex,
      targetHex: item.targetHex,
      stepDiff: item.stepDiff,
      baseScore: item.baseScore,
      speedBonus: item.speedBonus,
      elapsedSec: item.elapsedSec,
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

  // --- ダンジョンモード最終リザルト ＆ 世界ランキング連動 ---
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
    rankingLockedText.textContent = Ranking.getLockedMessage("dungeon");
    rankingLockedWrap.classList.remove("hidden");
  }

  function formatDungeonScoreText(score) {
    const s = Math.round(Number(score) || 0);
    if (s >= 5000) return "50F";
    return `${Math.floor(s / 100)}F`;
  }

  async function renderDungeonFinalScreen(record, isNewRecord) {
    state.mode = "dungeon";
    state.phase = "final";
    state.latestDungeonRecord = record;
    state.rankingSubmittedThisRun = false;
    updateHeader();

    appCard.classList.add("is-final");
    screenPlay.classList.add("hidden");
    screenFinal.classList.add("hidden");
    screenDungeonFinal.classList.remove("hidden");

    dungeonBadgeNewRecord.classList.toggle("hidden", !isNewRecord);

    dungeonClearedNum.textContent = `${record.clearedFloors}F`;
    const pct = Math.min(100, (record.clearedFloors / DUNGEON_FLOORS) * 100);
    dungeonBarFill.style.width = `${pct}%`;
    dungeonRankTitle.textContent =
      record.rankTitle ||
      getDungeonRankInfo(record.clearedFloors, record.allClear).title;

    if (record.allClear) {
      const isNoMiss =
        record.dungeonScore >= 5100 ||
        (record.remainingHp >= DUNGEON_MAX_HP &&
          record.perfectCount >= DUNGEON_FLOORS);
      dungeonClearComment.textContent = isNoMiss
        ? "PERFECT CLEAR! ノーミス全50階層制覇！"
        : "ALL CLEAR! 全50階層制覇！";
      dungeonClearComment.classList.remove("hidden");
      dungeonResultHearts.classList.remove("hidden");
      renderHearts(dungeonResultHearts, record.remainingHp, DUNGEON_MAX_HP);
      dungeonPerfectStat.textContent = `✨ PERFECT: ${record.perfectCount} / ${DUNGEON_FLOORS}`;
      dungeonDefeatCard.classList.add("hidden");
    } else {
      dungeonClearComment.classList.add("hidden");
      dungeonClearComment.textContent = "";
      dungeonResultHearts.classList.add("hidden");
      dungeonResultHearts.innerHTML = "";
      dungeonPerfectStat.textContent = `✨ PERFECT: ${record.perfectCount}回`;

      if (record.defeatRound) {
        const d = record.defeatRound;
        dungeonDefeatCard.classList.remove("hidden");
        dungeonDefeatDamage.textContent =
          formatDamageText(d.stepDiff) ||
          String(d.damageText || "").replace(/^❤︎-/, "❤︎ -");
        dungeonDefeatImg.src = resolvePaintingThumbUrl(d);
        dungeonDefeatImg.alt = d.title;
        dungeonDefeatTitle.textContent = d.title;
        dungeonDefeatArtist.textContent = d.artist;

        const gRgb = normalizeRgb(d.guessRgb, d.guessHex);
        const tRgb = normalizeRgb(d.targetRgb, d.targetHex);
        dungeonDefeatChipGuess.style.backgroundColor = rgbStr(gRgb);
        dungeonDefeatChipGuess.style.color = getContrastTextColor(gRgb);
        dungeonDefeatChipTarget.style.backgroundColor = rgbStr(tRgb);
        dungeonDefeatChipTarget.style.color = getContrastTextColor(tRgb);
      } else {
        dungeonDefeatCard.classList.add("hidden");
      }
    }

    const shareText = buildDungeonShareText(record);
    btnDungeonShareX.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}`;
    btnDungeonShareX.dataset.shareText = shareText;

    hideAllFinalRankingWraps();

    if (Ranking.getWeeklyLock(undefined, "dungeon")) {
      applyFinalRankingLockedState();
      return;
    }

    if (record.dungeonScore < Ranking.getMinQualifyScore("dungeon")) {
      rankingEncourageWrap.classList.remove("hidden");
      const neededFloors = Math.max(
        1,
        DUNGEON_RANK_QUALIFY_FLOORS - record.clearedFloors
      );
      rankingEncourageText.textContent = `あと ${neededFloors} F で世界ランク挑戦権！`;
      return;
    }

    const weekReg = Ranking.getWeeklyRegistration(undefined, "dungeon");
    const myPlayerId = Ranking.getPlayerId();
    if (!weekReg || weekReg.playerId !== myPlayerId) {
      rankingFormWrap.classList.remove("hidden");
      rankingSubmitStatus.classList.add("hidden");
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "ランキングに登録";
      inputPlayerName.disabled = false;
      inputPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNameWidthCounter();
      return;
    }

    rankingAutoWrap.classList.remove("hidden");
    if (record.dungeonScore > weekReg.score) {
      rankingAutoText.textContent = "今週の世界ランキングを更新中...";
      const res = await Ranking.autoUpdateWeeklyRankingIfHigher({
        mode: "dungeon",
        score: record.dungeonScore,
        title: "",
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
      rankingAutoText.textContent = `今週の世界ランキング登録済み（登録名：${weekReg.name} ／ 最高 ${formatDungeonScoreText(
        weekReg.score
      )}）`;
    }
  }

  function finishDungeonGame() {
    const allClear = state.hp > 0 && state.history.length >= DUNGEON_FLOORS;
    const clearedFloors = allClear
      ? DUNGEON_FLOORS
      : Math.max(0, state.history.length - 1);
    const dungeonScore = encodeDungeonScore(clearedFloors, state.hp, allClear);

    const floors = state.history.map((item, idx) => ({
      floor: item.floor || idx + 1,
      id: item.id,
      title: item.title,
      artist: item.artist,
      localUrl: item.localUrl,
      ar: item.ar,
      pin: item.pin ? { x: item.pin.x, y: item.pin.y } : null,
      guessRgb: { ...item.guessRgb },
      targetRgb: { ...item.targetRgb },
      guessHex: item.guessHex,
      targetHex: item.targetHex,
      stepDiff: item.stepDiff,
      damageText: item.damageText || formatDamageText(item.stepDiff),
      score: item.score,
    }));

    const defeatRound =
      !allClear && floors.length > 0 ? floors[floors.length - 1] : null;

    const runEntry = {
      playedAt: Date.now(),
      clearedFloors,
      remainingHp: allClear ? state.hp : 0,
      allClear,
      rankTitle: getDungeonRankInfo(clearedFloors, allClear).title,
      perfectCount: state.perfectCount,
      dungeonScore,
      defeatRound,
      floors,
    };

    const { isNewRecord } = recordCompletedDungeonRun(runEntry);
    renderDungeonFinalScreen(runEntry, isNewRecord);
  }

  // --- ゲーム開始 / モード切替 ---
  function startNewNormalGame() {
    state.mode = "normal";
    state.roundIndex = 0;
    state.totalScore = 0;
    state.hp = DUNGEON_MAX_HP;
    state.perfectCount = 0;
    state.history = [];
    state.usedHues = [];
    state.latestRecord = null;
    state.latestDungeonRecord = null;
    const { deck, shuffledPool } = createRandomDeck();
    state.deck = deck;
    state.shuffledPool = shuffledPool;
    state.nextFallbackIdx = TOTAL_ROUNDS;
    startRound();
  }

  function startNewDungeonGame() {
    state.mode = "dungeon";
    state.roundIndex = 0;
    state.totalScore = 0;
    state.hp = DUNGEON_MAX_HP;
    state.maxHp = DUNGEON_MAX_HP;
    state.perfectCount = 0;
    state.history = [];
    state.usedHues = [];
    state.latestRecord = null;
    state.latestDungeonRecord = null;
    const { deck, shuffledPool } = createDungeonDeck({ count: DUNGEON_FLOORS });
    state.deck = deck;
    state.shuffledPool = shuffledPool;
    state.nextFallbackIdx = Math.min(DUNGEON_FLOORS, deck.length);
    startRound();
  }

  function switchMode(nextMode) {
    const normalized = nextMode === "dungeon" ? "dungeon" : "normal";
    if (normalized === "dungeon") {
      startNewDungeonGame();
    } else {
      startNewNormalGame();
    }
  }

  // --- モーダル: 履歴（通常 / ダンジョン タブ切替・階層詳細・個別答え合わせ） ---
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
    const score =
      typeof rawRound.score === "number" && Number.isFinite(rawRound.score)
        ? Math.round(rawRound.score)
        : 500;
    const stepDiff =
      typeof rawRound.stepDiff === "number" && Number.isFinite(rawRound.stepDiff)
        ? Math.round(rawRound.stepDiff)
        : Math.max(
            0,
            Math.min(
              8,
              Math.round(
                (NORMAL_BASE_MAX - Math.min(NORMAL_BASE_MAX, score)) / 500
              )
            )
          );
    const baseScore =
      typeof rawRound.baseScore === "number" && Number.isFinite(rawRound.baseScore)
        ? Math.round(rawRound.baseScore)
        : Math.max(500, NORMAL_BASE_MAX - stepDiff * 500);
    const speedBonus =
      typeof rawRound.speedBonus === "number" &&
      Number.isFinite(rawRound.speedBonus)
        ? Math.max(0, Math.round(rawRound.speedBonus))
        : Math.max(0, score - baseScore);
    const elapsedSec =
      typeof rawRound.elapsedSec === "number" &&
      Number.isFinite(rawRound.elapsedSec)
        ? Math.max(0, Math.round(rawRound.elapsedSec * 10) / 10)
        : 0;
    const pin =
      rawRound.pin &&
      typeof rawRound.pin.x === "number" &&
      typeof rawRound.pin.y === "number"
        ? rawRound.pin
        : p && p.pins && p.pins[0]
          ? { x: p.pins[0].x, y: p.pins[0].y }
          : null;

    return {
      floor: rawRound.floor || null,
      id: rawRound.id || "",
      title: rawRound.title || (p && p.title) || "---",
      artist: rawRound.artist || (p && p.artist) || "---",
      thumbUrl: resolvePaintingThumbUrl(rawRound),
      ar:
        typeof rawRound.ar === "number" && rawRound.ar > 0
          ? rawRound.ar
          : null,
      pin,
      guessRgb,
      targetRgb,
      guessHex,
      targetHex,
      stepDiff,
      baseScore,
      speedBonus,
      elapsedSec,
      damageText: stepDiff > 0 ? formatDamageText(stepDiff) : "",
      score,
    };
  }

  function syncHistoryTabs() {
    const isDungeon = state.historyTab === "dungeon";
    tabHistoryNormal.classList.toggle("is-active", !isDungeon);
    tabHistoryNormal.setAttribute("aria-selected", String(!isDungeon));
    tabHistoryDungeon.classList.toggle("is-active", isDungeon);
    tabHistoryDungeon.setAttribute("aria-selected", String(isDungeon));
  }

  function showHistoryListView() {
    historyDetailView.classList.add("hidden");
    historyDungeonFloorsView.classList.add("hidden");
    historyList.classList.remove("hidden");
    state.selectedDungeonRun = null;
  }

  function showHistoryDungeonFloorsView() {
    historyDetailView.classList.add("hidden");
    historyList.classList.add("hidden");
    historyDungeonFloorsView.classList.remove("hidden");
  }

  function openHistoryRoundDetail(rawRound, options = {}) {
    const isDungeonFloor = Boolean(options.isDungeonFloor);
    const detail = resolveHistoryRound(rawRound);
    state.detailSource = isDungeonFloor ? "dungeon_floors" : "normal_list";

    historyList.classList.add("hidden");
    historyDungeonFloorsView.classList.add("hidden");
    historyDetailView.classList.remove("hidden");
    btnHistoryBack.textContent = isDungeonFloor
      ? "← 階層一覧に戻る"
      : "← 履歴一覧に戻る";

    if (detail.ar) {
      historyPaintingPinWrap.style.setProperty("--art-ar-num", String(detail.ar));
    }
    historyDetailImg.onload = () => {
      if (
        historyDetailImg.naturalWidth > 0 &&
        historyDetailImg.naturalHeight > 0
      ) {
        historyPaintingPinWrap.style.setProperty(
          "--art-ar-num",
          String(
            historyDetailImg.naturalWidth / historyDetailImg.naturalHeight
          )
        );
      }
    };
    historyDetailImg.src = detail.thumbUrl;
    historyDetailImg.alt = `${detail.title}（${detail.artist}）`;
    if (
      !detail.ar &&
      historyDetailImg.complete &&
      historyDetailImg.naturalWidth > 0
    ) {
      historyPaintingPinWrap.style.setProperty(
        "--art-ar-num",
        String(historyDetailImg.naturalWidth / historyDetailImg.naturalHeight)
      );
    }

    if (detail.pin) {
      historyLoupeMarker.style.left = `${detail.pin.x * 100}%`;
      historyLoupeMarker.style.top = `${detail.pin.y * 100}%`;
      historyLoupeMarker.classList.remove("hidden");
    } else {
      historyLoupeMarker.classList.add("hidden");
    }

    historyDetailTitle.textContent = detail.title;
    historyDetailArtist.textContent = detail.artist;

    if (isDungeonFloor) {
      historyDetailNormalWrap.classList.add("hidden");
      historyDetailBreakdown.classList.add("hidden");
      historyDetailDungeonWrap.classList.remove("hidden");
      historyDetailFloorTag.textContent = `${detail.floor || 1}F`;
      if (detail.stepDiff === 0) {
        historyDetailDungeonPerfect.classList.remove("hidden");
        historyDetailDungeonHeal.textContent = PERFECT_HEAL_TEXT;
        historyDetailDungeonHeal.classList.remove("hidden");
        historyDetailDungeonDamage.classList.add("hidden");
      } else {
        historyDetailDungeonPerfect.classList.add("hidden");
        historyDetailDungeonHeal.classList.add("hidden");
        historyDetailDungeonDamage.textContent =
          detail.damageText || formatDamageText(detail.stepDiff);
        historyDetailDungeonDamage.classList.remove("hidden");
      }
    } else {
      historyDetailDungeonWrap.classList.add("hidden");
      historyDetailNormalWrap.classList.remove("hidden");
      historyDetailBreakdown.classList.remove("hidden");
      historyDetailScore.textContent = detail.score.toLocaleString();
      historyDetailPerfect.classList.toggle(
        "hidden",
        detail.score !== MAX_ROUND_SCORE
      );
      applyBreakdownPills(historyPillBaseScore, historyPillSpeedBonus, {
        baseScore: detail.baseScore,
        speedBonus: detail.speedBonus,
        elapsedSec: detail.elapsedSec,
        stepDiff: detail.stepDiff,
      });
    }

    historyChipGuess.style.backgroundColor = rgbStr(detail.guessRgb);
    historyChipGuess.style.color = getContrastTextColor(detail.guessRgb);
    historyChipGuessVal.textContent = detail.guessHex;

    historyChipTarget.style.backgroundColor = rgbStr(detail.targetRgb);
    historyChipTarget.style.color = getContrastTextColor(detail.targetRgb);
    historyChipTargetVal.textContent = detail.targetHex;
  }

  function openHistoryDungeonRun(run) {
    state.selectedDungeonRun = run;
    showHistoryDungeonFloorsView();

    historyDungeonRunSummary.innerHTML = "";
    const left = document.createElement("div");
    left.className = "history-date";
    left.textContent = formatPlayedAt(run.playedAt || Date.now());

    const right = document.createElement("div");
    right.className = "history-head-right";
    const statusEl = document.createElement("span");
    statusEl.className = "history-total";
    statusEl.textContent = run.allClear
      ? `${DUNGEON_FLOORS}F / ${DUNGEON_FLOORS}F`
      : `${run.clearedFloors || 0}F / ${DUNGEON_FLOORS}F`;
    right.appendChild(statusEl);
    if (run.allClear) {
      const heartsEl = document.createElement("div");
      heartsEl.className = "heart-gauge heart-gauge-mini";
      renderHearts(heartsEl, run.remainingHp || 0, DUNGEON_MAX_HP);
      right.appendChild(heartsEl);
    }
    const perfEl = document.createElement("span");
    perfEl.className = "history-rank-pill";
    perfEl.textContent = `✨ ${run.perfectCount || 0}`;
    right.appendChild(perfEl);

    historyDungeonRunSummary.append(left, right);

    historyDungeonFloorsList.innerHTML = "";
    const floors = Array.isArray(run.floors) ? run.floors : [];
    floors.forEach((f, idx) => {
      const resolved = resolveHistoryRound({ ...f, floor: f.floor || idx + 1 });
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-round-row is-dungeon-floor";
      btn.setAttribute(
        "aria-label",
        `${resolved.floor}F ${resolved.title} の答え合わせ詳細を見る`
      );

      const floorEl = document.createElement("span");
      floorEl.className = "history-floor-tag";
      floorEl.textContent = `${resolved.floor}F`;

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

      const stEl = document.createElement("span");
      if (resolved.stepDiff === 0) {
        stEl.className = "history-dungeon-status is-perfect";
        stEl.textContent = `PERFECT! ${PERFECT_HEAL_TEXT}`;
      } else {
        stEl.className = "history-dungeon-status is-damage";
        stEl.textContent = resolved.damageText || formatDamageText(resolved.stepDiff);
      }

      const chevron = document.createElement("span");
      chevron.className = "history-round-chevron";
      chevron.textContent = "›";
      chevron.setAttribute("aria-hidden", "true");

      btn.append(floorEl, img, nameEl, joined, stEl, chevron);
      btn.addEventListener("click", () => {
        openHistoryRoundDetail(resolved, { isDungeonFloor: true });
      });
      historyDungeonFloorsList.appendChild(btn);
    });
  }

  function renderNormalHistoryList() {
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
        rBtn.setAttribute(
          "aria-label",
          `${resolved.title} の答え合わせ詳細を見る`
        );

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
          openHistoryRoundDetail(r, { isDungeonFloor: false });
        });
        roundsWrap.appendChild(rBtn);
      }

      card.append(head, roundsWrap);
      historyList.appendChild(card);
    }
  }

  function renderDungeonHistoryList() {
    const { history } = loadDungeonHistoryStore();
    historyList.innerHTML = "";

    if (!history || history.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ranking-empty";
      empty.textContent = "ダンジョンのプレイ履歴がありません";
      historyList.appendChild(empty);
      return;
    }

    for (const run of history) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-card history-run-btn";

      const head = document.createElement("div");
      head.className = "history-card-head";

      const dateEl = document.createElement("span");
      dateEl.className = "history-date";
      dateEl.textContent = formatPlayedAt(run.playedAt || Date.now());

      const right = document.createElement("div");
      right.className = "history-head-right";
      if (run.allClear) {
        const heartsEl = document.createElement("div");
        heartsEl.className = "heart-gauge heart-gauge-mini";
        renderHearts(heartsEl, run.remainingHp || 0, DUNGEON_MAX_HP);
        right.appendChild(heartsEl);
      }
      const totalEl = document.createElement("span");
      totalEl.className = "history-total";
      totalEl.textContent = run.allClear
        ? `${DUNGEON_FLOORS}F / ${DUNGEON_FLOORS}F`
        : `${run.clearedFloors || 0}F / ${DUNGEON_FLOORS}F`;
      right.appendChild(totalEl);
      head.append(dateEl, right);

      const sub = document.createElement("div");
      sub.className = "history-dungeon-sub";
      const perfEl = document.createElement("span");
      perfEl.textContent = run.allClear
        ? `✨ PERFECT: ${run.perfectCount || 0} / ${DUNGEON_FLOORS}`
        : `✨ PERFECT: ${run.perfectCount || 0}回 ／ 最終問題: ${
            (run.defeatRound && run.defeatRound.title) || "---"
          }`;
      const chev = document.createElement("span");
      chev.className = "history-round-chevron";
      chev.textContent = "詳細 ›";
      sub.append(perfEl, chev);

      btn.append(head, sub);
      btn.addEventListener("click", () => {
        openHistoryDungeonRun(run);
      });
      historyList.appendChild(btn);
    }
  }

  function renderHistoryModal() {
    syncHistoryTabs();
    showHistoryListView();
    if (state.historyTab === "dungeon") {
      renderDungeonHistoryList();
    } else {
      renderNormalHistoryList();
    }
  }

  function openHistoryModal(initialTab = null) {
    state.historyTab =
      initialTab === "dungeon" || initialTab === "normal"
        ? initialTab
        : state.mode;
    renderHistoryModal();
    modalHistory.classList.remove("hidden");
  }

  function closeHistoryModal() {
    modalHistory.classList.add("hidden");
    showHistoryListView();
  }

  // --- ウィークリー世界ランキングモーダル（ノーマル / ダンジョン タブ切替） ---
  function syncRankingTabs() {
    const isDungeon = state.rankingTab === "dungeon";
    tabRankingNormal.classList.toggle("is-active", !isDungeon);
    tabRankingNormal.setAttribute("aria-selected", String(!isDungeon));
    tabRankingDungeon.classList.toggle("is-active", isDungeon);
    tabRankingDungeon.setAttribute("aria-selected", String(isDungeon));
  }

  function renderRankingEntries(res, rankMode = state.rankingTab) {
    const tabMode = rankMode === "normal" ? "normal" : "dungeon";
    const isLocked = Boolean(res && res.locked);
    if (isLocked) {
      rankingLockedBanner.textContent = Ranking.getLockedMessage(tabMode);
      rankingLockedBanner.classList.remove("hidden");
      if (state.phase === "final") {
        if (tabMode === "normal" && state.mode === "normal") {
          applyNormalFinalRankingLockedState();
        } else if (tabMode === "dungeon" && state.mode === "dungeon") {
          applyFinalRankingLockedState();
        }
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
      userCol.appendChild(nameEl);
      if (isSelf) {
        const youEl = document.createElement("span");
        youEl.className = "ranking-you-pill";
        youEl.textContent = "YOU";
        userCol.appendChild(youEl);
      }

      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      const intScore = Math.round(Number(entry.score) || 0);
      if (tabMode === "normal") {
        if (entry.title) {
          const titleEl = document.createElement("span");
          titleEl.className = "ranking-user-title";
          titleEl.textContent = entry.title;
          userCol.appendChild(titleEl);
        }
        scoreEl.textContent = `${intScore.toLocaleString()} pt`;
      } else if (intScore >= 5000) {
        const clearPill = document.createElement("span");
        clearPill.className = "ranking-clear-badge";
        clearPill.textContent = "50F";
        const heartsEl = document.createElement("div");
        heartsEl.className = "heart-gauge heart-gauge-mini";
        const remHp = Math.min(
          DUNGEON_MAX_HP,
          Math.max(1, Math.round((intScore - 5000) / 10))
        );
        renderHearts(heartsEl, remHp, DUNGEON_MAX_HP);
        scoreEl.append(clearPill, heartsEl);
      } else {
        scoreEl.textContent = `${Math.floor(intScore / 100)}F`;
      }

      row.append(posEl, userCol, scoreEl);
      rankingList.appendChild(row);
    });
  }

  function updateCountdownDisplay() {
    rankingCountdown.textContent = Ranking.getJstWeeklyCountdown();
  }

  async function loadAndRenderRankingTab(forceRefresh = false) {
    const tabMode = state.rankingTab === "normal" ? "normal" : "dungeon";
    const token = ++state.rankingFetchToken;
    syncRankingTabs();
    rankingList.innerHTML = '<div class="ranking-empty">読み込み中...</div>';
    rankingLockedBanner.classList.add("hidden");
    rankingModeNote.classList.add("hidden");
    const res = await Ranking.fetchWeeklyRanking(forceRefresh, tabMode);
    if (token !== state.rankingFetchToken || state.rankingTab !== tabMode) {
      return;
    }
    renderRankingEntries(res, tabMode);
  }

  async function openRankingModal(prefetchedResult = null, initialTab = null) {
    const resolvedTab =
      initialTab === "normal" || initialTab === "dungeon"
        ? initialTab
        : prefetchedResult &&
            (prefetchedResult.rankMode === "normal" ||
              prefetchedResult.rankMode === "dungeon")
          ? prefetchedResult.rankMode
          : state.mode;
    state.rankingTab = resolvedTab;
    syncRankingTabs();
    modalRanking.classList.remove("hidden");
    updateCountdownDisplay();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdownDisplay, 1000);

    if (prefetchedResult) {
      renderRankingEntries(prefetchedResult, resolvedTab);
      return;
    }

    await loadAndRenderRankingTab(false);
  }

  function closeRankingModal() {
    modalRanking.classList.add("hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function initConfirmRuleDiagram() {
    if (!confirmRuleRing || confirmRuleRing.childElementCount > 0) return;
    const samplePalette = generateHue16Palette(
      { r: 225, g: 75, b: 65 },
      () => 0.5
    );
    renderHue16Ring(confirmRuleRing, samplePalette, 2, 2, {
      centerLabel: "ズレ 2",
    });
  }

  function openModeConfirmModal(targetMode) {
    const target = targetMode === "dungeon" ? "dungeon" : "normal";
    state.pendingModeSwitch = target;
    initConfirmRuleDiagram();
    modeConfirmMessage.textContent =
      target === "dungeon"
        ? "ダンジョンモードに切り替えますか？"
        : "ノーマルモードに切り替えますか？";
    if (confirmModeNormal) {
      confirmModeNormal.classList.toggle("is-target", target === "normal");
    }
    if (confirmModeDungeon) {
      confirmModeDungeon.classList.toggle("is-target", target === "dungeon");
    }
    modalModeConfirm.classList.remove("hidden");
  }

  function closeModeConfirmModal() {
    modalModeConfirm.classList.add("hidden");
    state.pendingModeSwitch = null;
  }

  // --- イベント登録 ---
  btnModeToggle.addEventListener("click", () => {
    const target = state.mode === "dungeon" ? "normal" : "dungeon";
    openModeConfirmModal(target);
  });

  btnModeCancel.addEventListener("click", closeModeConfirmModal);
  btnModeConfirm.addEventListener("click", () => {
    const target = state.pendingModeSwitch;
    closeModeConfirmModal();
    if (target) {
      switchMode(target);
    }
  });
  modalModeConfirm.addEventListener("click", (e) => {
    if (e.target === modalModeConfirm) closeModeConfirmModal();
  });

  btnAction.addEventListener("click", () => {
    if (state.phase === "guessing") {
      submitCurrentGuess();
    } else if (state.phase === "revealed") {
      if (state.mode === "dungeon") {
        if (state.hp <= 0 || state.roundIndex + 1 >= DUNGEON_FLOORS) {
          finishDungeonGame();
        } else {
          state.roundIndex += 1;
          startRound();
        }
      } else if (state.roundIndex + 1 < TOTAL_ROUNDS) {
        state.roundIndex += 1;
        startRound();
      } else {
        finishGame();
      }
    }
  });

  btnStartDungeonCta.addEventListener("click", () => switchMode("dungeon"));
  btnPlayAgain.addEventListener("click", startNewNormalGame);
  btnDungeonRetry.addEventListener("click", startNewDungeonGame);
  btnBackNormal.addEventListener("click", () => switchMode("normal"));

  btnOpenHistory.addEventListener("click", () => openHistoryModal("normal"));
  btnDungeonOpenHistory.addEventListener("click", () =>
    openHistoryModal("dungeon")
  );
  btnCloseHistory.addEventListener("click", closeHistoryModal);

  tabHistoryNormal.addEventListener("click", () => {
    state.historyTab = "normal";
    renderHistoryModal();
  });
  tabHistoryDungeon.addEventListener("click", () => {
    state.historyTab = "dungeon";
    renderHistoryModal();
  });

  btnDungeonFloorsBack.addEventListener("click", showHistoryListView);
  btnHistoryBack.addEventListener("click", () => {
    if (state.detailSource === "dungeon_floors" && state.selectedDungeonRun) {
      openHistoryDungeonRun(state.selectedDungeonRun);
    } else {
      showHistoryListView();
    }
  });
  modalHistory.addEventListener("click", (e) => {
    if (e.target === modalHistory) closeHistoryModal();
  });

  btnOpenRanking.addEventListener("click", () => openRankingModal(null, "normal"));
  btnDungeonOpenRanking.addEventListener("click", () =>
    openRankingModal(null, "dungeon")
  );
  btnCloseRanking.addEventListener("click", closeRankingModal);
  tabRankingNormal.addEventListener("click", () => {
    if (state.rankingTab === "normal") return;
    state.rankingTab = "normal";
    loadAndRenderRankingTab(false);
  });
  tabRankingDungeon.addEventListener("click", () => {
    if (state.rankingTab === "dungeon") return;
    state.rankingTab = "dungeon";
    loadAndRenderRankingTab(false);
  });
  modalRanking.addEventListener("click", (e) => {
    if (e.target === modalRanking) closeRankingModal();
  });

  inputNormalPlayerName.addEventListener("input", updateNormalNameWidthCounter);

  btnSubmitNormalRanking.addEventListener("click", async () => {
    if (state.normalRankingSubmittedThisRun || !state.latestRecord) return;
    const rawName = inputNormalPlayerName.value;
    const safeName = Ranking.sanitizePlayerName(rawName);
    savePlayerName(safeName === "名無し" && !rawName.trim() ? "" : safeName);

    btnSubmitNormalRanking.disabled = true;
    btnSubmitNormalRanking.textContent = "登録中...";

    const res = await Ranking.submitWeeklyRanking({
      mode: "normal",
      name: safeName,
      score: state.latestRecord.totalScore,
      title: state.latestRecord.rankTitle || "",
    });

    if (res.locked || res.reason === "week_locked") {
      state.normalRankingSubmittedThisRun = true;
      applyNormalFinalRankingLockedState();
      openRankingModal(res, "normal");
      return;
    }

    if (res.ok) {
      state.normalRankingSubmittedThisRun = true;
      inputNormalPlayerName.disabled = true;
      btnSubmitNormalRanking.textContent = "登録済み";
      normalRankingSubmitStatus.textContent = res.ranked
        ? `今週の世界 ${res.rank} 位にランクインしました！`
        : "送信完了（今週のTOP10圏外でした）";
      normalRankingSubmitStatus.classList.remove("hidden");
      openRankingModal(res, "normal");
    } else {
      btnSubmitNormalRanking.disabled = false;
      btnSubmitNormalRanking.textContent = "ランキングに登録";
      normalRankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      normalRankingSubmitStatus.classList.remove("hidden");
    }
  });

  inputPlayerName.addEventListener("input", updateNameWidthCounter);

  btnSubmitRanking.addEventListener("click", async () => {
    if (state.rankingSubmittedThisRun || !state.latestDungeonRecord) return;
    const rawName = inputPlayerName.value;
    const safeName = Ranking.sanitizePlayerName(rawName);
    savePlayerName(safeName === "名無し" && !rawName.trim() ? "" : safeName);

    btnSubmitRanking.disabled = true;
    btnSubmitRanking.textContent = "登録中...";

    const res = await Ranking.submitWeeklyRanking({
      mode: "dungeon",
      name: safeName,
      score: state.latestDungeonRecord.dungeonScore,
      title: "",
    });

    if (res.locked || res.reason === "week_locked") {
      state.rankingSubmittedThisRun = true;
      applyFinalRankingLockedState();
      openRankingModal(res, "dungeon");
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
      openRankingModal(res, "dungeon");
    } else {
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "ランキングに登録";
      rankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      rankingSubmitStatus.classList.remove("hidden");
    }
  });

  // テスト用ヘルパー公開
  Object.assign(window.IroGuesserPaintings, {
    MAX_ROUND_SCORE,
    MAX_TOTAL_SCORE,
    NORMAL_RANK_QUALIFY_SCORE,
    DUNGEON_FLOORS,
    DUNGEON_MAX_HP,
    RECENT_PAINTINGS_MAX,
    createRandomDeck,
    createDungeonDeck,
    calculateHueStepScore,
    calculateNormalRoundScore,
    encodeDungeonScore,
    formatDamageText,
    buildShareText,
    buildDungeonShareText,
    getRankInfo,
    getDungeonRankInfo,
    loadHistoryStore,
    recordCompletedGame,
    loadDungeonHistoryStore,
    recordCompletedDungeonRun,
    loadRecentPaintingIds,
    saveRecentPaintingIds,
    recordRecentPaintingId,
    renderFinalScreen,
    renderDungeonFinalScreen,
    finishGame,
    finishDungeonGame,
    switchMode,
    startNewNormalGame,
    startNewDungeonGame,
    submitCurrentGuess,
    openHistoryModal,
    openHistoryDungeonRun,
    openHistoryRoundDetail,
    showHistoryListView,
    openRankingModal,
    openModeConfirmModal,
    closeModeConfirmModal,
    renderHue16Ring,
    fitCanvasSize,
    startRound,
    getCurrentState: () => state,
  });

  // 切替確認モーダル用の16色ミニ図解を初期化
  initConfirmRuleDiagram();
  // 初回起動：即座に通常モードQ1/3を開始
  startNewNormalGame();
})();
