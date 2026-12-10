(function () {
  "use strict";

  // 通常版一本化フラグ（ダンジョンモードの全ロジック・設定は dungeon-archive.js に温存）
  const ENABLE_DUNGEON_MODE = false;

  const TOTAL_ROUNDS = 3;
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
  const PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_player_name";
  const LEGACY_PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_v2_player_name";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-paintings/";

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

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
  const pillBaseScore = document.getElementById("pill-base-score");
  const pillSpeedBonus = document.getElementById("pill-speed-bonus");
  const chipGuess = document.getElementById("chip-guess");
  const chipGuessVal = document.getElementById("chip-guess-val");
  const chipTarget = document.getElementById("chip-target");
  const chipTargetVal = document.getElementById("chip-target-val");
  const revealRingWrap = document.getElementById("reveal-ring-wrap");

  const paletteGrid = document.getElementById("palette-grid");
  const btnAction = document.getElementById("btn-action");

  // 最終リザルトDOM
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
  const historyPillBaseScore = document.getElementById("history-pill-base-score");
  const historyPillSpeedBonus = document.getElementById("history-pill-speed-bonus");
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
    deck: [],
    shuffledPool: [],
    nextFallbackIdx: TOTAL_ROUNDS,
    roundIndex: 0,
    totalScore: 0,
    history: [],
    usedHues: [],
    paletteItems: [],
    selectedPaletteIndex: null,
    currentPaintingData: null,
    roundStartTime: 0,
    loadToken: 0,
    latestRecord: null,
    normalRankingSubmittedThisRun: false,
    rankingFetchToken: 0,
  };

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

        // モノトーン状態で描画準備完了後に安全に可視化し、裏計測タイマー開始
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (token !== state.loadToken) return;
            paintingImg.classList.add("is-ready");
            loupeMarker.classList.remove("hidden");
            recordRecentPaintingId(painting.id);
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

    state.totalScore += score;

    state.history.push({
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

    roundScoreNum.textContent = score.toLocaleString();
    badgePerfect.classList.toggle("hidden", !isPerfect);
    applyBreakdownPills(pillBaseScore, pillSpeedBonus, {
      baseScore,
      speedBonus,
      elapsedSec,
      stepDiff,
    });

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
    state.mode = "normal";
    state.phase = "final";
    state.latestRecord = record;
    state.normalRankingSubmittedThisRun = false;
    updateHeader();

    appCard.classList.add("is-final");
    screenPlay.classList.add("hidden");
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

  // --- ゲーム開始 ---
  function startNewNormalGame() {
    state.mode = "normal";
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

  // --- モーダル: 直近10ゲーム履歴 ＆ 詳細ビュー ---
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

    historyChipGuess.style.backgroundColor = rgbStr(detail.guessRgb);
    historyChipGuess.style.color = getContrastTextColor(detail.guessRgb);
    historyChipGuessVal.textContent = detail.guessHex;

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

      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      const intScore = Math.round(Number(entry.score) || 0);
      scoreEl.textContent = `${intScore.toLocaleString()} pt`;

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
      title: state.latestRecord.rankTitle || "",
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
    MAX_ROUND_SCORE,
    MAX_TOTAL_SCORE,
    NORMAL_RANK_QUALIFY_SCORE,
    RECENT_PAINTINGS_MAX,
    createRandomDeck,
    calculateNormalRoundScore,
    buildShareText,
    getRankInfo,
    loadHistoryStore,
    recordCompletedGame,
    loadRecentPaintingIds,
    saveRecentPaintingIds,
    recordRecentPaintingId,
    renderFinalScreen,
    finishGame,
    startNewNormalGame,
    submitCurrentGuess,
    openHistoryModal,
    openHistoryRoundDetail,
    showHistoryListView,
    openRankingModal,
    renderHue16Ring,
    fitCanvasSize,
    startRound,
    getCurrentState: () => state,
  });

  // 初回起動：即座に1問目を開始
  startNewNormalGame();
})();
