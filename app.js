(function () {
  "use strict";

  // 通常版一本化フラグ（ダンジョンモードの全ロジック・設定は dungeon-archive.js に温存）
  const ENABLE_DUNGEON_MODE = false;

  const TOTAL_ROUNDS = 5;
  const TIME_LIMIT_SEC = 30.0;
  const HUE_DIVISIONS = 16;
  const STEP_PENALTY = 500;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const MAX_TOTAL_TIME_SEC = TOTAL_ROUNDS * TIME_LIMIT_SEC;
  const NORMAL_RANK_QUALIFY_SCORE = 21000;
  const MAX_HISTORY_ITEMS = 10;
  const RECENT_MAX_BY_DIFF = {
    beginner: 6,
    intermediate: 10,
    advanced: 10,
  };
  const SAMPLE_MAX_W = 600;
  const SAMPLE_MAX_H = 450;

  const HISTORY_STORAGE_KEY = "iroguesser_paintings_v3_history";
  const RECENT_PAINTINGS_STORAGE_KEY = "iroguesser_paintings_v2_recent_diff";
  const PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_player_name";
  const LEGACY_PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_v2_player_name";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-paintings/";

  const {
    PAINTINGS,
    DIFFICULTY_ORDER,
    loadPaintingImage,
    rgbToOklab,
    shuffleFisherYates,
    getUniquePaintingPool,
    createPaintingGameSession,
    getAverageRgb,
    findPaintingPin,
  } = window.IroGuesserPaintings;

  const Ranking = window.IroGuesserRanking;
  const VALID_POOL = getUniquePaintingPool(PAINTINGS);
  const PAINTING_BY_ID = new Map(PAINTINGS.map((p) => [p.id, p]));

  // オフスクリーンサンプリング用Canvas（画面には描画せずゼロちらつきを維持）
  const sampleCanvas = document.createElement("canvas");
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  // DOM参照
  const appCard = document.getElementById("app-card");
  const hudProgressDots = document.getElementById("hud-progress-dots");
  const hudBestVal = document.getElementById("hud-best-val");
  const btnOpenHistory = document.getElementById("btn-open-history");
  const btnOpenRanking = document.getElementById("btn-open-ranking");

  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");

  const paintingPinWrap = document.getElementById("painting-pin-wrap");
  const paintingImg = document.getElementById("painting-img");
  const stageLoading = document.getElementById("stage-loading");
  const loupeMarker = document.getElementById("loupe-marker");
  const paintingCaptionRow = document.getElementById("painting-caption-row");
  const artworkTitle = document.getElementById("artwork-title");
  const stageHint = document.getElementById("stage-hint");
  const timerWrap = document.getElementById("timer-wrap");
  const timerBarFill = document.getElementById("timer-bar-fill");
  const timerText = document.getElementById("timer-text");

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
  const badgeTimeup = document.getElementById("badge-timeup");
  const revealStepPill = document.getElementById("reveal-step-pill");
  const revealRingWrap = document.getElementById("reveal-ring-wrap");
  const chipGuess = document.getElementById("chip-guess");
  const chipGuessVal = document.getElementById("chip-guess-val");
  const chipTarget = document.getElementById("chip-target");
  const chipTargetVal = document.getElementById("chip-target-val");

  const paletteGrid = document.getElementById("palette-grid");
  const btnAction = document.getElementById("btn-action");

  // 最終リザルトDOM
  const badgeNewRecord = document.getElementById("badge-new-record");
  const finalTotal = document.getElementById("final-total");
  const finalClearTime = document.getElementById("final-clear-time");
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
  const btnPlayAgain = document.getElementById("btn-play-again");
  const btnShareX = document.getElementById("btn-share-x");

  // 履歴＆ランキングモーダルDOM
  const modalHistory = document.getElementById("modal-history");
  const btnCloseHistory = document.getElementById("btn-close-history");
  const historyList = document.getElementById("history-list");
  const historyDetailView = document.getElementById("history-detail-view");
  const btnHistoryBack = document.getElementById("btn-history-back");
  const historyPaintingPinWrap = document.getElementById("history-painting-pin-wrap");
  const historyDetailImg = document.getElementById("history-detail-img");
  const historyLoupeMarker = document.getElementById("history-loupe-marker");
  const historyDetailTitle = document.getElementById("history-detail-title");
  const historyDetailArtist = document.getElementById("history-detail-artist");
  const historyDetailScore = document.getElementById("history-detail-score");
  const historyDetailPerfect = document.getElementById("history-detail-perfect");
  const historyDetailTimeup = document.getElementById("history-detail-timeup");
  const historyDetailStepPill = document.getElementById("history-detail-step-pill");
  const historyRingWrap = document.getElementById("history-ring-wrap");
  const historyChipGuess = document.getElementById("history-chip-guess");
  const historyChipGuessVal = document.getElementById("history-chip-guess-val");
  const historyChipTarget = document.getElementById("history-chip-target");
  const historyChipTargetVal = document.getElementById("history-chip-target-val");

  const modalRanking = document.getElementById("modal-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const rankingCountdown = document.getElementById("ranking-countdown");
  const rankingLockedBanner = document.getElementById("ranking-locked-banner");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const rankingList = document.getElementById("ranking-list");

  let countdownTimer = null;

  const state = {
    mode: "normal",
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    roundsPlan: [],
    deck: [],
    roundIndex: 0,
    totalScore: 0,
    history: [],
    paletteItems: [],
    ringColors: [], // step 0..15 の順のHEX配列（色相環描画用）
    selectedPaletteIndex: null,
    currentPaintingData: null,
    roundStartTime: 0,
    timerRafId: null,
    loadToken: 0,
    latestRecord: null,
    normalRankingSubmittedThisRun: false,
    rankingFetchToken: 0,
  };

  // --- 0.1s単位タイム丸め・表記ヘルパー ---
  function normalizeClearTimeSec(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.min(MAX_TOTAL_TIME_SEC, Math.max(0, Math.round(num * 10) / 10));
  }

  function formatTimeLabel(val) {
    return `TIME：${normalizeClearTimeSec(val).toFixed(1)} s`;
  }

  // --- ルビ描画ヘルパー ---
  function renderRuby(el, segmentsOrText, fallbackKana) {
    if (!el) return;
    el.innerHTML = "";
    if (Array.isArray(segmentsOrText)) {
      for (const seg of segmentsOrText) {
        if (Array.isArray(seg) && seg.length >= 2) {
          const ruby = document.createElement("ruby");
          ruby.appendChild(document.createTextNode(String(seg[0])));
          const rt = document.createElement("rt");
          rt.textContent = String(seg[1]);
          ruby.appendChild(rt);
          el.appendChild(ruby);
        } else {
          el.appendChild(document.createTextNode(String(seg || "")));
        }
      }
      return;
    }
    const text = String(segmentsOrText || "");
    const kana = String(fallbackKana || "");
    if (kana && /[一-龯々ヶ]/.test(text)) {
      const ruby = document.createElement("ruby");
      ruby.appendChild(document.createTextNode(text));
      const rt = document.createElement("rt");
      rt.textContent = kana;
      ruby.appendChild(rt);
      el.appendChild(ruby);
      return;
    }
    el.textContent = text;
  }

  function renderPaintingTitleRuby(el, item) {
    if (!el) return;
    const p = item && item.id ? PAINTING_BY_ID.get(item.id) : null;
    const ruby = (item && item.titleRuby) || (p && p.titleRuby);
    const title = (item && item.title) || (p && p.title) || "---";
    const kana = (item && item.titleKana) || (p && p.titleKana) || "";
    if (Array.isArray(ruby)) {
      renderRuby(el, ruby);
    } else {
      renderRuby(el, title, kana);
    }
  }

  function renderPaintingArtistRuby(el, item) {
    if (!el) return;
    const p = item && item.id ? PAINTING_BY_ID.get(item.id) : null;
    const ruby = (item && item.artistRuby) || (p && p.artistRuby);
    const artist = (item && item.artist) || (p && p.artist) || "---";
    const kana = (item && item.artistKana) || (p && p.artistKana) || "";
    if (Array.isArray(ruby)) {
      renderRuby(el, ruby);
    } else {
      renderRuby(el, artist, kana);
    }
  }

  // --- 難易度別クールダウン ＆ 5問セッション生成 ---
  function emptyRecentMap() {
    return { beginner: [], intermediate: [], advanced: [] };
  }

  function loadRecentByDiff() {
    const out = emptyRecentMap();
    try {
      const raw = window.localStorage.getItem(RECENT_PAINTINGS_STORAGE_KEY);
      if (!raw) return out;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return out;
      for (const diff of DIFFICULTY_ORDER) {
        const arr = Array.isArray(parsed[diff]) ? parsed[diff] : [];
        const maxLen = RECENT_MAX_BY_DIFF[diff] || 6;
        const seen = new Set();
        for (const item of arr) {
          const pid = String(item || "").trim();
          if (pid && !seen.has(pid)) {
            seen.add(pid);
            out[diff].push(pid);
            if (out[diff].length >= maxLen) break;
          }
        }
      }
      return out;
    } catch (_err) {
      return emptyRecentMap();
    }
  }

  function saveRecentByDiff(recentMap) {
    const out = emptyRecentMap();
    for (const diff of DIFFICULTY_ORDER) {
      const arr = Array.isArray(recentMap && recentMap[diff]) ? recentMap[diff] : [];
      const maxLen = RECENT_MAX_BY_DIFF[diff] || 6;
      const seen = new Set();
      for (const item of arr) {
        const pid = String(item || "").trim();
        if (pid && !seen.has(pid)) {
          seen.add(pid);
          out[diff].push(pid);
          if (out[diff].length >= maxLen) break;
        }
      }
    }
    try {
      window.localStorage.setItem(RECENT_PAINTINGS_STORAGE_KEY, JSON.stringify(out));
    } catch (_err) {
      // ignore storage errors
    }
    return out;
  }

  function recordRecentPaintingId(id, difficulty) {
    const pid = String(id || "").trim();
    const diff = difficulty || (PAINTING_BY_ID.get(pid) && PAINTING_BY_ID.get(pid).difficulty);
    if (!pid || !DIFFICULTY_ORDER.includes(diff)) return loadRecentByDiff();
    const current = loadRecentByDiff();
    current[diff] = [pid, ...current[diff].filter((c) => c !== pid)];
    return saveRecentByDiff(current);
  }

  function createGameSession(options = {}) {
    const recentByDiff = options.recentByDiff || loadRecentByDiff();
    return createPaintingGameSession({
      rng: typeof options.rng === "function" ? options.rng : Math.random,
      pool: Array.isArray(options.pool) ? options.pool : VALID_POOL,
      recentByDiff,
    });
  }

  // --- 直近10ゲーム履歴・ハイスコア永続化 ---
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
      return (
        window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY) ||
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

  // --- 色計算・OKLCH色相16分割・純粋色相採点 ---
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

  // OKLab → Linear sRGB 変換（色域チェック用）
  function oklabToLinearSrgb(L, a, b) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;

    return {
      r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      b: -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    };
  }

  function isLinearInSrgbGamut(lin, eps = 1e-4) {
    return (
      lin.r >= -eps &&
      lin.r <= 1 + eps &&
      lin.g >= -eps &&
      lin.g <= 1 + eps &&
      lin.b >= -eps &&
      lin.b <= 1 + eps
    );
  }

  function linearChannelToSrgbByte(v) {
    const clamped = Math.max(0, Math.min(1, v));
    const s =
      clamped <= 0.0031308
        ? 12.92 * clamped
        : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.min(255, Math.max(0, Math.round(s * 255)));
  }

  // 明度L・色相角hRadを固定し、sRGB色域外の場合は彩度Cのみ二分探索で丸めてRGBへ変換
  function oklchToGamutSafeRgb(L, targetC, hRad) {
    const cosH = Math.cos(hRad);
    const sinH = Math.sin(hRad);

    const directLin = oklabToLinearSrgb(L, targetC * cosH, targetC * sinH);
    if (isLinearInSrgbGamut(directLin)) {
      return {
        r: linearChannelToSrgbByte(directLin.r),
        g: linearChannelToSrgbByte(directLin.g),
        b: linearChannelToSrgbByte(directLin.b),
      };
    }

    let lo = 0;
    let hi = Math.max(0, targetC);
    for (let iter = 0; iter < 18; iter++) {
      const mid = (lo + hi) * 0.5;
      const lin = oklabToLinearSrgb(L, mid * cosH, mid * sinH);
      if (isLinearInSrgbGamut(lin)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const safeLin = oklabToLinearSrgb(L, lo * cosH, lo * sinH);
    return {
      r: linearChannelToSrgbByte(safeLin.r),
      g: linearChannelToSrgbByte(safeLin.g),
      b: linearChannelToSrgbByte(safeLin.b),
    };
  }

  // 正解RGBを基準に OKLCH 色相均等16分割（22.5°刻み）のパレットを生成
  function buildHueSplitPalette(targetRgb, rng = Math.random) {
    const lab = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const baseC = Math.hypot(lab.a, lab.b);
    const baseH = Math.atan2(lab.b, lab.a);
    const effectiveC = Math.max(baseC, 0.065);

    const orderedSteps = [];
    for (let k = 0; k < HUE_DIVISIONS; k++) {
      if (k === 0) {
        const rgb = {
          r: Math.min(255, Math.max(0, Math.round(targetRgb.r))),
          g: Math.min(255, Math.max(0, Math.round(targetRgb.g))),
          b: Math.min(255, Math.max(0, Math.round(targetRgb.b))),
        };
        orderedSteps.push({
          hueStep: 0,
          isAnswer: true,
          rgb,
          hex: rgbToHex(rgb),
        });
      } else {
        const hRad = baseH + (k * 2 * Math.PI) / HUE_DIVISIONS;
        const rgb = oklchToGamutSafeRgb(lab.L, effectiveC, hRad);
        orderedSteps.push({
          hueStep: k,
          isAnswer: false,
          rgb,
          hex: rgbToHex(rgb),
        });
      }
    }

    const ringColors = orderedSteps.map((item) => item.hex);
    const shuffled = shuffleFisherYates(orderedSteps, rng);
    return {
      paletteItems: shuffled,
      ringColors,
    };
  }

  function getHueStepDiff(hueStep) {
    const k = ((Number(hueStep) || 0) % HUE_DIVISIONS + HUE_DIVISIONS) % HUE_DIVISIONS;
    return Math.min(k, HUE_DIVISIONS - k);
  }

  // 純粋な色相一致度のみで採点（5,000点満点・1ステップズレで -500pt）
  function calculatePaintingRoundScore(_targetRgb, chosenItem, elapsedSec = 0) {
    const rawSec = Math.min(
      TIME_LIMIT_SEC,
      Math.max(0, Math.round((Number(elapsedSec) || 0) * 10) / 10)
    );
    if (!chosenItem) {
      return {
        score: 0,
        hueStep: null,
        stepDiff: null,
        elapsedSec: TIME_LIMIT_SEC,
        rawElapsedSec: TIME_LIMIT_SEC,
        isExact: false,
        isPerfect: false,
        isUnselectedTimeout: true,
      };
    }

    const hueStep =
      typeof chosenItem.hueStep === "number" && Number.isFinite(chosenItem.hueStep)
        ? ((Math.round(chosenItem.hueStep) % HUE_DIVISIONS) + HUE_DIVISIONS) % HUE_DIVISIONS
        : chosenItem.isAnswer
          ? 0
          : 8;
    const stepDiff = getHueStepDiff(hueStep);
    const score = Math.max(0, MAX_ROUND_SCORE - stepDiff * STEP_PENALTY);
    const isExact = stepDiff === 0;

    return {
      score,
      hueStep,
      stepDiff,
      elapsedSec: rawSec,
      rawElapsedSec: rawSec,
      isExact,
      isPerfect: isExact && score === MAX_ROUND_SCORE,
      isUnselectedTimeout: false,
    };
  }

  function formatStepDiffLabel(stepDiff, isUnselectedTimeout) {
    if (isUnselectedTimeout || typeof stepDiff !== "number") {
      return "時間切れ";
    }
    if (stepDiff === 0) {
      return "色相一致 ±0";
    }
    const deg = (stepDiff * 22.5).toFixed(stepDiff % 2 === 0 ? 0 : 1);
    return `ズレ ${stepDiff}（${deg}°）`;
  }

  // --- 色相環比較 SVG 描画（真上 = 正解 step 0、22.5°刻み16分割） ---
  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describeRingWedge(cx, cy, rInner, rOuter, startAngleDeg, endAngleDeg) {
    const p1 = polarToCartesian(cx, cy, rOuter, startAngleDeg);
    const p2 = polarToCartesian(cx, cy, rOuter, endAngleDeg);
    const p3 = polarToCartesian(cx, cy, rInner, endAngleDeg);
    const p4 = polarToCartesian(cx, cy, rInner, startAngleDeg);
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  function renderHueRingSvg(container, { ringColors, guessHueStep, isUnselected }) {
    if (!container) return;
    container.innerHTML = "";

    const colors =
      Array.isArray(ringColors) && ringColors.length === HUE_DIVISIONS
        ? ringColors
        : Array.from({ length: HUE_DIVISIONS }, (_, k) => `hsl(${k * 22.5}, 70%, 52%)`);

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 68 68");
    svg.setAttribute("class", "hue-ring-svg");
    svg.setAttribute("aria-hidden", "true");

    const cx = 34;
    const cy = 34;
    const rOuter = 29.5;
    const rInner = 17.5;
    const sliceDeg = 360 / HUE_DIVISIONS; // 22.5°

    const hasGuess =
      !isUnselected &&
      typeof guessHueStep === "number" &&
      Number.isFinite(guessHueStep);
    const normGuess = hasGuess
      ? ((Math.round(guessHueStep) % HUE_DIVISIONS) + HUE_DIVISIONS) % HUE_DIVISIONS
      : null;
    const stepDiff = hasGuess ? getHueStepDiff(normGuess) : null;

    // 1. 16個の扇形セグメント描画（step 0 を真上 -90° に配置）
    for (let k = 0; k < HUE_DIVISIONS; k++) {
      const centerDeg = -90 + k * sliceDeg;
      const startDeg = centerDeg - sliceDeg / 2 + 0.5;
      const endDeg = centerDeg + sliceDeg / 2 - 0.5;
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", describeRingWedge(cx, cy, rInner, rOuter, startDeg, endDeg));
      path.setAttribute("fill", colors[k] || "#94a3b8");

      const isTarget = k === 0;
      const isChosen = hasGuess && k === normGuess;
      if (isTarget || isChosen) {
        path.setAttribute("fill-opacity", "1");
      } else {
        path.setAttribute("fill-opacity", "0.78");
      }
      path.setAttribute("stroke", "#ffffff");
      path.setAttribute("stroke-width", "0.6");
      svg.appendChild(path);
    }

    // 2. 不正解で選択した場合、正解(真上)から選択位置への最短経路インジケータ弧を描画
    if (hasGuess && stepDiff > 0) {
      const dir = normGuess <= HUE_DIVISIONS / 2 ? 1 : -1;
      const arcR = 14.2;
      const a0 = -90;
      const a1 = -90 + dir * stepDiff * sliceDeg;
      const startPt = polarToCartesian(cx, cy, arcR, a0);
      const endPt = polarToCartesian(cx, cy, arcR, a1);
      const sweepFlag = dir === 1 ? 1 : 0;

      const arcPath = document.createElementNS(ns, "path");
      arcPath.setAttribute(
        "d",
        `M ${startPt.x.toFixed(2)} ${startPt.y.toFixed(2)} A ${arcR} ${arcR} 0 0 ${sweepFlag} ${endPt.x.toFixed(2)} ${endPt.y.toFixed(2)}`
      );
      arcPath.setAttribute("fill", "none");
      arcPath.setAttribute("stroke", "#2563eb");
      arcPath.setAttribute("stroke-width", "2.2");
      arcPath.setAttribute("stroke-linecap", "round");
      svg.appendChild(arcPath);
    }

    // 3. 選択位置（不正解時）の枠ハイライト
    if (hasGuess && normGuess !== 0) {
      const centerDeg = -90 + normGuess * sliceDeg;
      const startDeg = centerDeg - sliceDeg / 2 + 0.3;
      const endDeg = centerDeg + sliceDeg / 2 - 0.3;
      const guessOutline = document.createElementNS(ns, "path");
      guessOutline.setAttribute(
        "d",
        describeRingWedge(cx, cy, rInner - 0.5, rOuter + 0.5, startDeg, endDeg)
      );
      guessOutline.setAttribute("fill", "none");
      guessOutline.setAttribute("stroke", "#0f172a");
      guessOutline.setAttribute("stroke-width", "2.2");
      svg.appendChild(guessOutline);
    }

    // 4. 正解位置（真上 step 0）のゴールド枠ハイライト ＋ 上端三角マーカー
    {
      const centerDeg = -90;
      const startDeg = centerDeg - sliceDeg / 2 + 0.2;
      const endDeg = centerDeg + sliceDeg / 2 - 0.2;
      const targetOutline = document.createElementNS(ns, "path");
      targetOutline.setAttribute(
        "d",
        describeRingWedge(cx, cy, rInner - 0.6, rOuter + 0.8, startDeg, endDeg)
      );
      targetOutline.setAttribute("fill", "none");
      targetOutline.setAttribute("stroke", "#FBBC04");
      targetOutline.setAttribute("stroke-width", "2.4");
      svg.appendChild(targetOutline);

      const pinTri = document.createElementNS(ns, "polygon");
      pinTri.setAttribute("points", "34,4.2 31.3,0.4 36.7,0.4");
      pinTri.setAttribute("fill", "#FBBC04");
      pinTri.setAttribute("stroke", "#1E293B");
      pinTri.setAttribute("stroke-width", "0.7");
      svg.appendChild(pinTri);
    }

    // 5. 中央のステータスラベル（±0 / ズレ N / --）
    const centerBg = document.createElementNS(ns, "circle");
    centerBg.setAttribute("cx", String(cx));
    centerBg.setAttribute("cy", String(cy));
    centerBg.setAttribute("r", "12.2");
    centerBg.setAttribute("fill", "#ffffff");
    centerBg.setAttribute("stroke", "#e2e8f0");
    centerBg.setAttribute("stroke-width", "1");
    svg.appendChild(centerBg);

    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", String(cx));
    label.setAttribute("y", String(cy + 3.2));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("font-family", "inherit");
    label.setAttribute("font-weight", "800");
    if (!hasGuess) {
      label.setAttribute("font-size", "9");
      label.setAttribute("fill", "#64748b");
      label.textContent = "--";
    } else if (stepDiff === 0) {
      label.setAttribute("font-size", "9.5");
      label.setAttribute("fill", "#059669");
      label.textContent = "±0";
    } else {
      label.setAttribute("font-size", "7.4");
      label.setAttribute("fill", "#0f172a");
      label.textContent = `ズレ${stepDiff}`;
    }
    svg.appendChild(label);

    container.appendChild(svg);
  }

  // 25,000点満点基準のシリーズ共通6段階称号（3,000点刻み）
  function getRankInfo(totalScore) {
    if (totalScore >= 24000) {
      return { title: "伝説のIro-Master", next: null };
    }
    if (totalScore >= 21000) {
      return {
        title: "特級Iro-Guesser",
        next: { title: "伝説のIro-Master", min: 24000 },
      };
    }
    if (totalScore >= 18000) {
      return {
        title: "熟練の色探究者",
        next: { title: "特級Iro-Guesser", min: 21000 },
      };
    }
    if (totalScore >= 15000) {
      return {
        title: "エリート色戦士",
        next: { title: "熟練の色探究者", min: 18000 },
      };
    }
    if (totalScore >= 12000) {
      return {
        title: "駆け出し色マニア",
        next: { title: "エリート色戦士", min: 15000 },
      };
    }
    return {
      title: "期待のルーキー",
      next: { title: "駆け出し色マニア", min: 12000 },
    };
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

  // --- 30秒カウントダウンタイマー ---
  function stopRoundTimer() {
    if (state.timerRafId !== null) {
      cancelAnimationFrame(state.timerRafId);
      state.timerRafId = null;
    }
  }

  function renderTimerUi(remainingSec) {
    if (!timerWrap || !timerBarFill || !timerText) return;
    const safeRem = Math.max(0, Math.min(TIME_LIMIT_SEC, remainingSec));
    const pct = Math.max(0, Math.min(100, (safeRem / TIME_LIMIT_SEC) * 100));
    timerBarFill.style.width = `${pct}%`;
    timerText.textContent = `${safeRem.toFixed(1)}s`;
    timerWrap.classList.toggle("is-warning", safeRem <= 5.0);
  }

  function startRoundTimer() {
    stopRoundTimer();
    state.roundStartTime = performance.now();
    renderTimerUi(TIME_LIMIT_SEC);

    const tick = () => {
      if (state.phase !== "guessing") return;
      const elapsedSec = Math.max(
        0,
        (performance.now() - state.roundStartTime) / 1000
      );
      if (elapsedSec >= TIME_LIMIT_SEC) {
        renderTimerUi(0);
        submitCurrentGuess({ elapsedSec: TIME_LIMIT_SEC, timedOut: true });
        return;
      }
      renderTimerUi(TIME_LIMIT_SEC - elapsedSec);
      state.timerRafId = requestAnimationFrame(tick);
    };

    state.timerRafId = requestAnimationFrame(tick);
  }

  // --- UI同期 ---
  function updateHeader() {
    const isFinal = state.phase === "final";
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
    screenPlay.classList.remove("hidden", "is-revealed");
    screenPlay.classList.add("is-guessing");

    // ゼロちらつき保証：即座に非表示＆モノトーン状態にリセット
    paintingImg.classList.remove("is-ready");
    loupeMarker.classList.add("hidden");

    previewReveal.classList.add("hidden");
    previewGuess.classList.remove("hidden");
    previewBar.style.backgroundColor = "#e2e8f0";
    if (badgeTimeup) badgeTimeup.classList.add("hidden");
    if (timerWrap) timerWrap.classList.remove("hidden");
    if (revealRingWrap) revealRingWrap.innerHTML = "";

    artworkTitle.textContent = "";
    artworkTitle.classList.add("hidden");
    paintingCaptionRow.classList.add("is-centered");
    stageHint.className = "guess-hint";
    stageHint.textContent = "ルーペの中心の色を当てよう";
    stageHint.classList.remove("hidden");

    state.paletteItems = [];
    state.ringColors = [];
    state.selectedPaletteIndex = null;
    state.roundStartTime = 0;
    paletteGrid.innerHTML = "";
    paletteGrid.classList.remove("is-revealed");
    renderTimerUi(TIME_LIMIT_SEC);

    btnAction.textContent = "色を選択してください";
    btnAction.disabled = true;
  }

  function prefetchNext() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.roundsPlan.length) return;
    loadPaintingImage(state.roundsPlan[nextIdx].painting).catch(() => {});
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
    stopRoundTimer();
    const token = ++state.loadToken;
    state.phase = "loading";
    updateHeader();
    resetToGuessingView();
    stageLoading.textContent = "名画を読み込み中...";
    stageLoading.classList.remove("hidden");

    const roundPlan = state.roundsPlan[state.roundIndex];
    if (!roundPlan || !roundPlan.painting) return;
    const painting = roundPlan.painting;
    const presetPin = roundPlan.presetPin;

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

      let pin;
      if (presetPin) {
        const px = Math.min(w - 1, Math.max(0, Math.round(presetPin.x * w)));
        const py = Math.min(h - 1, Math.max(0, Math.round(presetPin.y * h)));
        const rgb = getAverageRgb(colorImage, w, h, px, py, 5);
        pin = {
          x: presetPin.x,
          y: presetPin.y,
          px,
          py,
          rgb,
          hue: presetPin.hue,
        };
      } else {
        pin = findPaintingPin(colorImage, w, h, painting, Math.random, null);
      }

      if (!pin) {
        throw new Error(`No valid chromatic pin found for ${painting.id}`);
      }

      // OKLCH色相均等16分割（22.5°刻み）パレットを生成
      const { paletteItems, ringColors } = buildHueSplitPalette(pin.rgb, Math.random);

      const ar = natW / natH;
      paintingPinWrap.style.setProperty("--art-ar-num", String(ar));

      // モノトーンかつopacity:0の状態で完全にデコード完了を待つ
      await waitImageReady(paintingImg, loadedImg.src);
      if (token !== state.loadToken) return;

      state.paletteItems = paletteItems;
      state.ringColors = ringColors;
      state.currentPaintingData = {
        painting,
        pin,
        ar,
      };

      renderPaletteButtons();
      loupeMarker.style.left = `${pin.x * 100}%`;
      loupeMarker.style.top = `${pin.y * 100}%`;
      stageLoading.classList.add("hidden");

      // モノトーン状態で描画準備完了後に安全に可視化し、30秒タイマー開始
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (token !== state.loadToken) return;
          paintingImg.classList.add("is-ready");
          loupeMarker.classList.remove("hidden");
          recordRecentPaintingId(painting.id, painting.difficulty);
          state.phase = "guessing";
          startRoundTimer();
          prefetchNext();
        });
      });
    } catch (_err) {
      if (token !== state.loadToken) return;
      stageLoading.textContent =
        "名画の読み込みに失敗しました。再読み込みしてください。";
    }
  }

  function submitCurrentGuess(options = {}) {
    if (state.phase !== "guessing" || !state.currentPaintingData) {
      return;
    }

    const timedOut = Boolean(options.timedOut);
    const chosenIdx = state.selectedPaletteIndex;
    const chosenItem =
      chosenIdx !== null && state.paletteItems[chosenIdx]
        ? state.paletteItems[chosenIdx]
        : null;

    if (!chosenItem && !timedOut) {
      return;
    }

    stopRoundTimer();
    state.phase = "revealed";
    const { painting, pin, ar } = state.currentPaintingData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = chosenItem ? { ...chosenItem.rgb } : null;
    const rawElapsedSec = timedOut
      ? TIME_LIMIT_SEC
      : typeof options.elapsedSec === "number" && Number.isFinite(options.elapsedSec)
        ? Math.min(TIME_LIMIT_SEC, Math.max(0, Math.round(options.elapsedSec * 10) / 10))
        : state.roundStartTime > 0
          ? Math.min(
              TIME_LIMIT_SEC,
              Math.max(0, Math.round(((performance.now() - state.roundStartTime) / 1000) * 10) / 10)
            )
          : 0;

    const calc = calculatePaintingRoundScore(targetRgb, chosenItem, rawElapsedSec);
    state.totalScore += calc.score;

    state.history.push({
      id: painting.id,
      title: painting.title,
      titleKana: painting.titleKana,
      titleRuby: painting.titleRuby,
      artist: painting.artist,
      artistKana: painting.artistKana,
      artistRuby: painting.artistRuby,
      difficulty: painting.difficulty,
      localUrl: painting.localUrl,
      remoteUrl: painting.remoteUrl,
      ar,
      pin: { x: pin.x, y: pin.y },
      guessRgb,
      targetRgb,
      guessHex: guessRgb ? rgbToHex(guessRgb) : null,
      targetHex: rgbToHex(targetRgb),
      hueStep: calc.hueStep,
      stepDiff: calc.stepDiff,
      ringColors: [...state.ringColors],
      elapsedSec: calc.elapsedSec,
      rawElapsedSec: calc.rawElapsedSec,
      isExact: calc.isExact,
      isPerfect: calc.isPerfect,
      isUnselectedTimeout: calc.isUnselectedTimeout,
      score: calc.score,
    });

    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    paintingCaptionRow.classList.remove("is-centered");
    artworkTitle.innerHTML = "";
    const titleSpan = document.createElement("span");
    renderPaintingTitleRuby(titleSpan, painting);
    artworkTitle.appendChild(titleSpan);
    const artistInline = document.createElement("span");
    artistInline.className = "artwork-artist-inline";
    artistInline.appendChild(document.createTextNode("/ "));
    const artistNameSpan = document.createElement("span");
    renderPaintingArtistRuby(artistNameSpan, painting);
    artistInline.appendChild(artistNameSpan);
    artworkTitle.appendChild(artistInline);
    artworkTitle.classList.remove("hidden");
    stageHint.classList.add("hidden");
    if (timerWrap) timerWrap.classList.add("hidden");

    previewGuess.classList.add("hidden");
    previewReveal.classList.remove("hidden");

    roundScoreNum.textContent = calc.score.toLocaleString();
    badgePerfect.classList.toggle("hidden", !calc.isPerfect);
    if (badgeTimeup) {
      badgeTimeup.classList.toggle("hidden", !calc.isUnselectedTimeout);
    }

    if (revealStepPill) {
      revealStepPill.textContent = formatStepDiffLabel(
        calc.stepDiff,
        calc.isUnselectedTimeout
      );
      revealStepPill.classList.toggle("is-exact", calc.isExact);
    }

    // 色相環による比較表示
    renderHueRingSvg(revealRingWrap, {
      ringColors: state.ringColors,
      guessHueStep: calc.hueStep,
      isUnselected: calc.isUnselectedTimeout,
    });

    if (guessRgb) {
      chipGuess.style.backgroundColor = rgbStr(guessRgb);
      chipGuess.style.color = getContrastTextColor(guessRgb);
      chipGuessVal.textContent = rgbToHex(guessRgb);
    } else {
      chipGuess.style.backgroundColor = "#e2e8f0";
      chipGuess.style.color = "#475569";
      chipGuessVal.textContent = "未選択";
    }

    chipTarget.style.backgroundColor = rgbStr(targetRgb);
    chipTarget.style.color = getContrastTextColor(targetRgb);
    chipTargetVal.textContent = rgbToHex(targetRgb);

    // 16色パレット上に正解・選択ハイライトを表示してロック
    paletteGrid.classList.add("is-revealed");
    Array.from(paletteGrid.children).forEach((btn, idx) => {
      const item = state.paletteItems[idx];
      btn.disabled = true;
      btn.classList.remove("is-selected");
      btn.innerHTML = "";
      if (item && item.isAnswer) {
        btn.classList.add("is-answer");
        const check = document.createElement("span");
        check.className = "palette-badge-check";
        check.textContent = "✓";
        btn.appendChild(check);
      } else if (idx === chosenIdx) {
        btn.classList.add("is-wrong-choice");
        const picked = document.createElement("span");
        picked.className = "palette-badge-picked";
        picked.textContent =
          typeof calc.stepDiff === "number" ? `ズレ${calc.stepDiff}` : "選択";
        btn.appendChild(picked);
      }
    });

    btnAction.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次へ" : "最終結果";
    btnAction.disabled = false;
  }

  // --- SNSシェア・URL共通 ---
  function scoreToEmojiBlocks(score) {
    let greens = 0;
    if (score >= 4800) greens = 5;
    else if (score >= 4000) greens = 4;
    else if (score >= 3000) greens = 3;
    else if (score >= 2000) greens = 2;
    else if (score > 0) greens = 1;
    else greens = 0;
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

  function resolvePaintingThumbUrl(item) {
    const p = item && item.id ? PAINTING_BY_ID.get(item.id) : null;
    return (
      (item && item.localUrl) ||
      (p && p.localUrl) ||
      (p && p.remoteUrl) ||
      ""
    );
  }

  // --- 最終リザルト ＆ ウィークリー世界ランキング連動 ---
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
    stopRoundTimer();
    state.mode = "normal";
    state.phase = "final";
    state.latestRecord = record;
    state.normalRankingSubmittedThisRun = false;
    updateHeader();

    appCard.classList.add("is-final");
    screenPlay.classList.add("hidden");
    screenFinal.classList.remove("hidden");

    const clearTime = normalizeClearTimeSec(record.clearTime);

    badgeNewRecord.classList.toggle("hidden", !isNewRecord);
    finalTotal.textContent = record.totalScore.toLocaleString();
    if (finalClearTime) {
      finalClearTime.textContent = formatTimeLabel(clearTime);
    }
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
      renderPaintingTitleRuby(nameEl, item);
      artCol.append(thumbImg, nameEl);

      const joined = document.createElement("div");
      joined.className = "final-mini-joined";
      const gHalf = document.createElement("div");
      if (item.guessHex) {
        gHalf.style.backgroundColor = item.guessHex;
      } else {
        gHalf.className = "final-mini-unselected";
      }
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
      btnSubmitNormalRanking.textContent = "世界ランクに登録";
      inputNormalPlayerName.disabled = false;
      inputNormalPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNormalNameWidthCounter();
      return;
    }

    normalRankingAutoWrap.classList.remove("hidden");
    const isBetter = Ranking.isBetterRecord(
      record.totalScore,
      clearTime,
      weekReg.score,
      weekReg.clearTime
    );
    if (isBetter) {
      normalRankingAutoText.textContent = "今週の世界ランキングを更新中...";
      const res = await Ranking.autoUpdateWeeklyRankingIfHigher({
        mode: "normal",
        score: record.totalScore,
        clearTime,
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
      const regTime =
        typeof weekReg.clearTime === "number"
          ? ` · ${formatTimeLabel(weekReg.clearTime)}`
          : "";
      normalRankingAutoText.textContent = `今週の世界ランキング登録済み（登録名：${
        weekReg.name
      } ／ 最高 ${Number(weekReg.score || 0).toLocaleString()} pt${regTime}）`;
    }
  }

  function finishGame() {
    const rank = getRankInfo(state.totalScore);
    const rounds = state.history.map((item) => ({
      id: item.id,
      title: item.title,
      titleKana: item.titleKana,
      titleRuby: item.titleRuby,
      artist: item.artist,
      artistKana: item.artistKana,
      artistRuby: item.artistRuby,
      localUrl: item.localUrl,
      ar: item.ar,
      pin: item.pin ? { x: item.pin.x, y: item.pin.y } : null,
      guessRgb: item.guessRgb ? { ...item.guessRgb } : null,
      targetRgb: { ...item.targetRgb },
      guessHex: item.guessHex,
      targetHex: item.targetHex,
      hueStep: item.hueStep,
      stepDiff: item.stepDiff,
      ringColors: Array.isArray(item.ringColors) ? [...item.ringColors] : null,
      elapsedSec: item.elapsedSec,
      rawElapsedSec: item.rawElapsedSec,
      isUnselectedTimeout: Boolean(item.isUnselectedTimeout),
      isExact: Boolean(item.isExact),
      isPerfect: Boolean(item.isPerfect),
      score: item.score,
    }));
    const totalRawSec = rounds.reduce(
      (sum, r) => sum + normalizeClearTimeSec(r.rawElapsedSec ?? r.elapsedSec),
      0
    );
    const clearTime = normalizeClearTimeSec(totalRawSec);
    const gameEntry = {
      playedAt: Date.now(),
      totalScore: state.totalScore,
      clearTime,
      rankTitle: rank.title,
      rounds,
    };
    const { isNewRecord } = recordCompletedGame(gameEntry);
    renderFinalScreen(gameEntry, isNewRecord);
  }

  // --- ゲーム開始 ---
  function startNewNormalGame() {
    stopRoundTimer();
    state.mode = "normal";
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    state.latestRecord = null;
    const session = createGameSession();
    state.roundsPlan = session.rounds;
    state.deck = session.rounds.map((r) => r.painting);
    startRound();
  }

  // --- モーダル: 直近10ゲーム履歴 ＆ 詳細ビュー ---
  function formatPlayedAt(ts) {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${mm}/${dd} ${hh}:${mi}`;
  }

  function estimateHueStepFromRgb(targetRgb, guessRgb) {
    if (!targetRgb || !guessRgb) return null;
    const tLab = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const gLab = rgbToOklab(guessRgb.r, guessRgb.g, guessRgb.b);
    const tH = Math.atan2(tLab.b, tLab.a);
    const gH = Math.atan2(gLab.b, gLab.a);
    let diffRad = gH - tH;
    while (diffRad < 0) diffRad += 2 * Math.PI;
    while (diffRad >= 2 * Math.PI) diffRad -= 2 * Math.PI;
    return Math.round((diffRad / (2 * Math.PI)) * HUE_DIVISIONS) % HUE_DIVISIONS;
  }

  function resolveHistoryRound(rawRound) {
    const p = PAINTING_BY_ID.get(rawRound.id);
    const isUnselectedTimeout =
      Boolean(rawRound.isUnselectedTimeout) || !rawRound.guessHex;
    const guessRgb = isUnselectedTimeout
      ? null
      : normalizeRgb(rawRound.guessRgb, rawRound.guessHex);
    const targetRgb = normalizeRgb(rawRound.targetRgb, rawRound.targetHex);
    const guessHex = isUnselectedTimeout
      ? null
      : rawRound.guessHex || rgbToHex(guessRgb);
    const targetHex = rawRound.targetHex || rgbToHex(targetRgb);
    const score =
      typeof rawRound.score === "number" && Number.isFinite(rawRound.score)
        ? Math.round(rawRound.score)
        : 0;
    const pin =
      rawRound.pin &&
      typeof rawRound.pin.x === "number" &&
      typeof rawRound.pin.y === "number"
        ? rawRound.pin
        : p && p.pins && p.pins[0]
          ? { x: p.pins[0].x, y: p.pins[0].y }
          : null;

    const ringColors =
      Array.isArray(rawRound.ringColors) &&
      rawRound.ringColors.length === HUE_DIVISIONS
        ? rawRound.ringColors
        : buildHueSplitPalette(targetRgb).ringColors;

    const hueStep = isUnselectedTimeout
      ? null
      : typeof rawRound.hueStep === "number" && Number.isFinite(rawRound.hueStep)
        ? ((Math.round(rawRound.hueStep) % HUE_DIVISIONS) + HUE_DIVISIONS) % HUE_DIVISIONS
        : estimateHueStepFromRgb(targetRgb, guessRgb);

    const stepDiff =
      isUnselectedTimeout || hueStep === null
        ? null
        : typeof rawRound.stepDiff === "number" && Number.isFinite(rawRound.stepDiff)
          ? rawRound.stepDiff
          : getHueStepDiff(hueStep);

    return {
      id: rawRound.id || "",
      title: rawRound.title || (p && p.title) || "---",
      titleKana: rawRound.titleKana || (p && p.titleKana) || "",
      titleRuby: rawRound.titleRuby || (p && p.titleRuby) || null,
      artist: rawRound.artist || (p && p.artist) || "---",
      artistKana: rawRound.artistKana || (p && p.artistKana) || "",
      artistRuby: rawRound.artistRuby || (p && p.artistRuby) || null,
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
      hueStep,
      stepDiff,
      ringColors,
      score,
      isUnselectedTimeout,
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

    renderPaintingTitleRuby(historyDetailTitle, detail);
    renderPaintingArtistRuby(historyDetailArtist, detail);

    historyDetailScore.textContent = detail.score.toLocaleString();
    historyDetailPerfect.classList.toggle(
      "hidden",
      detail.score !== MAX_ROUND_SCORE
    );
    if (historyDetailTimeup) {
      historyDetailTimeup.classList.toggle("hidden", !detail.isUnselectedTimeout);
    }
    if (historyDetailStepPill) {
      historyDetailStepPill.textContent = formatStepDiffLabel(
        detail.stepDiff,
        detail.isUnselectedTimeout
      );
      historyDetailStepPill.classList.toggle("is-exact", detail.stepDiff === 0);
    }

    renderHueRingSvg(historyRingWrap, {
      ringColors: detail.ringColors,
      guessHueStep: detail.hueStep,
      isUnselected: detail.isUnselectedTimeout,
    });

    if (detail.guessRgb) {
      historyChipGuess.style.backgroundColor = rgbStr(detail.guessRgb);
      historyChipGuess.style.color = getContrastTextColor(detail.guessRgb);
      historyChipGuessVal.textContent = detail.guessHex;
    } else {
      historyChipGuess.style.backgroundColor = "#e2e8f0";
      historyChipGuess.style.color = "#475569";
      historyChipGuessVal.textContent = "未選択";
    }

    historyChipTarget.style.backgroundColor = rgbStr(detail.targetRgb);
    historyChipTarget.style.color = getContrastTextColor(detail.targetRgb);
    historyChipTargetVal.textContent = detail.targetHex;
  }

  function renderHistoryList() {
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
      const timeSuffix =
        typeof game.clearTime === "number"
          ? ` · ${formatTimeLabel(game.clearTime)}`
          : "";
      const totalEl = document.createElement("span");
      totalEl.className = "history-total";
      totalEl.textContent = `${Number(game.totalScore || 0).toLocaleString()} pt${timeSuffix}`;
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
        renderPaintingTitleRuby(nameEl, resolved);

        const joined = document.createElement("div");
        joined.className = "history-mini-joined";
        const gHalf = document.createElement("div");
        if (resolved.guessHex) {
          gHalf.style.backgroundColor = resolved.guessHex;
        } else {
          gHalf.className = "final-mini-unselected";
        }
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
    showHistoryListView();
    renderHistoryList();
    modalHistory.classList.remove("hidden");
  }

  function closeHistoryModal() {
    modalHistory.classList.add("hidden");
    showHistoryListView();
  }

  // --- モーダル: ウィークリー世界ランキング ---
  function renderRankingEntries(res) {
    const isLocked = Boolean(res && res.locked);
    if (isLocked) {
      rankingLockedBanner.textContent = Ranking.getLockedMessage("normal");
      rankingLockedBanner.classList.remove("hidden");
      if (state.phase === "final") {
        applyNormalFinalRankingLockedState();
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
      if (entry.title) {
        const titleEl = document.createElement("span");
        titleEl.className = "ranking-user-title";
        titleEl.textContent = entry.title;
        userCol.appendChild(titleEl);
      }

      const timeStr =
        typeof entry.clearTime === "number" && Number.isFinite(entry.clearTime)
          ? ` · ${formatTimeLabel(entry.clearTime)}`
          : "";
      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      const intScore = Math.round(Number(entry.score) || 0);
      scoreEl.textContent = `${intScore.toLocaleString()} pt${timeStr}`;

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

    const token = ++state.rankingFetchToken;
    rankingList.innerHTML = '<div class="ranking-empty">読み込み中...</div>';
    rankingLockedBanner.classList.add("hidden");
    rankingModeNote.classList.add("hidden");
    const res = await Ranking.fetchWeeklyRanking(false, "normal");
    if (token !== state.rankingFetchToken) return;
    renderRankingEntries(res);
  }

  function closeRankingModal() {
    modalRanking.classList.add("hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  // --- イベント登録 ---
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

  btnPlayAgain.addEventListener("click", startNewNormalGame);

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
      clearTime: normalizeClearTimeSec(state.latestRecord.clearTime),
      title: state.latestRecord.rankTitle || "特級Iro-Guesser",
    });

    if (res.locked || res.reason === "week_locked") {
      state.normalRankingSubmittedThisRun = true;
      applyNormalFinalRankingLockedState();
      openRankingModal(res);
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
      openRankingModal(res);
    } else {
      btnSubmitNormalRanking.disabled = false;
      btnSubmitNormalRanking.textContent = "世界ランクに登録";
      normalRankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      normalRankingSubmitStatus.classList.remove("hidden");
    }
  });

  // テスト用ヘルパー公開
  Object.assign(window.IroGuesserPaintings, {
    ENABLE_DUNGEON_MODE,
    TOTAL_ROUNDS,
    TIME_LIMIT_SEC,
    HUE_DIVISIONS,
    STEP_PENALTY,
    MAX_ROUND_SCORE,
    MAX_TOTAL_SCORE,
    MAX_TOTAL_TIME_SEC,
    NORMAL_RANK_QUALIFY_SCORE,
    RECENT_MAX_BY_DIFF,
    VALID_POOL,
    normalizeClearTimeSec,
    formatTimeLabel,
    buildHueSplitPalette,
    renderHueRingSvg,
    getHueStepDiff,
    createGameSession,
    calculatePaintingRoundScore,
    buildShareText,
    getRankInfo,
    loadHistoryStore,
    recordCompletedGame,
    loadRecentByDiff,
    saveRecentByDiff,
    recordRecentPaintingId,
    renderFinalScreen,
    finishGame,
    startNewNormalGame,
    submitCurrentGuess,
    openHistoryModal,
    openHistoryRoundDetail,
    showHistoryListView,
    openRankingModal,
    renderTimerUi,
    renderRuby,
    fitCanvasSize,
    startRound,
    getCurrentState: () => state,
  });

  // 初回起動：即座に1問目を開始（全5問）
  startNewNormalGame();
})();