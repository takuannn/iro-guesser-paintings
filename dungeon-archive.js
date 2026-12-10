// 拡張版・別ゲーム化用に温存されたダンジョンモード（全50階層）ロジック＆設定アーカイブ
// 通常版（index.html）からは読み込まれません。将来の別リポジトリ／モード復活時に流用可能です。
(function (root) {
  "use strict";

  const DUNGEON_FLOORS = 50;
  const DUNGEON_MAX_HP = 10; // ハート5個 × 半個単位(2) = 10
  const DUNGEON_RANK_QUALIFY_FLOORS = 10;
  const MAX_HISTORY_ITEMS = 10;
  const PERFECT_HEAL_TEXT = "❤︎ +0.5";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-paintings/";

  const DUNGEON_HISTORY_STORAGE_KEY = "iroguesser_paintings_dungeon_history_v1";
  const DUNGEON_PLAYER_NAME_STORAGE_KEY = "iroguesser_paintings_dungeon_player_name";

  const DUNGEON_FIRESTORE_CONFIG = {
    collectionName: "weekly_rankings_paintings_dungeon",
    minQualifyScore: 1000, // 10F以上
    maxTotalScore: 5100,   // 50Fクリア＋HP10（ノーミス全制覇）
    localRankPrefix: "iroguesser_paintings_dungeon_local_weekly_ranking_",
    weeklyRegPrefix: "iroguesser_paintings_dungeon_weekly_reg_",
    weeklyLockKey: "iroguesser_paintings_dungeon_weekly_lock",
    lockedMessage:
      "満点（50Fノーミス完全制覇）10名達成のため、今週のランキング更新は終了しました（次回リセット：日曜 0:00）",
  };

  const HEART_FULL_PATH =
    "M12 20.35l-1.45-1.32C5.4 14.56 2 11.48 2 7.7 2 4.62 4.42 2.2 7.5 2.2c1.74 0 3.41.81 4.5 2.09C13.09 3.01 14.76 2.2 16.5 2.2 19.58 2.2 22 4.62 22 7.7c0 3.78-3.4 6.86-8.55 11.34L12 20.35z";
  const HEART_LEFT_HALF_PATH =
    "M12 20.35l-1.45-1.32C5.4 14.56 2 11.48 2 7.7 2 4.62 4.42 2.2 7.5 2.2c1.74 0 3.41.81 4.5 2.09L12 20.35z";

  function createHeartSvg(kind, doc = typeof document !== "undefined" ? document : null) {
    if (!doc) return null;
    const ns = "http://www.w3.org/2000/svg";
    const svg = doc.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 22");
    svg.setAttribute("class", "heart-svg");
    svg.setAttribute("aria-hidden", "true");

    const base = doc.createElementNS(ns, "path");
    base.setAttribute("d", HEART_FULL_PATH);
    base.setAttribute("fill", kind === "full" ? "#ef4444" : "#e2e8f0");
    svg.appendChild(base);

    if (kind === "half") {
      const half = doc.createElementNS(ns, "path");
      half.setAttribute("d", HEART_LEFT_HALF_PATH);
      half.setAttribute("fill", "#ef4444");
      svg.appendChild(half);
    }

    const outline = doc.createElementNS(ns, "path");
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
    const doc = container.ownerDocument || (typeof document !== "undefined" ? document : null);
    if (!doc) return;
    container.innerHTML = "";
    const safeHp = Math.max(0, Math.min(maxHp, Math.round(Number(hp) || 0)));
    const totalHearts = Math.max(1, Math.round(maxHp / 2));
    for (let i = 0; i < totalHearts; i++) {
      const rem = safeHp - i * 2;
      const kind = rem >= 2 ? "full" : rem === 1 ? "half" : "empty";
      const svg = createHeartSvg(kind, doc);
      if (svg) container.appendChild(svg);
    }
  }

  function formatDamageText(stepDiff) {
    const diff = Math.max(0, Math.round(Number(stepDiff) || 0));
    if (diff <= 0) return "";
    return `❤︎ -${(diff / 2).toFixed(1)}`;
  }

  function applyDungeonTurn(currentHp, stepDiff, maxHp = DUNGEON_MAX_HP) {
    const safeHp = Math.max(0, Math.min(maxHp, Math.round(Number(currentHp) || 0)));
    const diff = Math.max(0, Math.round(Number(stepDiff) || 0));
    if (diff === 0) {
      const nextHp = Math.min(maxHp, safeHp + 1);
      return {
        nextHp,
        isPerfect: true,
        healed: nextHp > safeHp,
        damageText: "",
        healText: PERFECT_HEAL_TEXT,
        defeated: false,
      };
    }
    const nextHp = Math.max(0, safeHp - diff);
    return {
      nextHp,
      isPerfect: false,
      healed: false,
      damageText: formatDamageText(diff),
      healText: "",
      defeated: nextHp <= 0,
    };
  }

  function encodeDungeonScore(clearedFloors, hp, allClear) {
    const floors = Math.max(0, Math.min(DUNGEON_FLOORS, Math.round(Number(clearedFloors) || 0)));
    const safeHp = Math.max(0, Math.min(DUNGEON_MAX_HP, Math.round(Number(hp) || 0)));
    if (allClear && floors >= DUNGEON_FLOORS && safeHp > 0) {
      return 5000 + safeHp * 10;
    }
    return Math.min(4900, floors * 100);
  }

  function decodeDungeonScore(score) {
    const s = Math.round(Number(score) || 0);
    if (s >= 5000) {
      const remainingHp = Math.min(
        DUNGEON_MAX_HP,
        Math.max(1, Math.round((s - 5000) / 10))
      );
      return { allClear: true, clearedFloors: DUNGEON_FLOORS, remainingHp };
    }
    return {
      allClear: false,
      clearedFloors: Math.max(0, Math.floor(s / 100)),
      remainingHp: 0,
    };
  }

  function formatDungeonScoreText(score) {
    const s = Math.round(Number(score) || 0);
    if (s >= 5000) return "50F";
    return `${Math.floor(s / 100)}F`;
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

  function shuffleArrayFisherYates(list, rng = Math.random) {
    const arr = Array.isArray(list) ? list.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function createDungeonDeck(options = {}) {
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const rawPool = Array.isArray(options.pool)
      ? options.pool
      : root && root.IroGuesserPaintings && Array.isArray(root.IroGuesserPaintings.PAINTINGS)
        ? root.IroGuesserPaintings.PAINTINGS
        : [];
    const seen = new Set();
    const sourcePool = [];
    for (const p of rawPool) {
      if (p && p.id && !seen.has(p.id)) {
        seen.add(p.id);
        sourcePool.push(p);
      }
    }
    const targetCount = Math.max(
      1,
      Math.round(Number(options.count) || DUNGEON_FLOORS)
    );
    const firstPass = shuffleArrayFisherYates(sourcePool, rng);
    const combined = [...firstPass];

    while (combined.length < targetCount && sourcePool.length > 0) {
      const nextPass = shuffleArrayFisherYates(sourcePool, rng);
      if (
        nextPass.length > 1 &&
        combined.length > 0 &&
        nextPass[0].id === combined[combined.length - 1].id
      ) {
        const tmp = nextPass[0];
        nextPass[0] = nextPass[1];
        nextPass[1] = tmp;
      }
      combined.push(...nextPass);
    }

    return {
      deck: combined.slice(0, targetCount),
      shuffledPool: combined,
    };
  }

  function loadDungeonHistoryStore(storage = typeof window !== "undefined" ? window.localStorage : null) {
    const empty = {
      bestDungeonScore: 0,
      bestClearedFloors: 0,
      bestAllClear: false,
      history: [],
    };
    if (!storage) return empty;
    try {
      const raw = storage.getItem(DUNGEON_HISTORY_STORAGE_KEY);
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

  function saveDungeonHistoryStore(store, storage = typeof window !== "undefined" ? window.localStorage : null) {
    if (!storage) return;
    try {
      storage.setItem(
        DUNGEON_HISTORY_STORAGE_KEY,
        JSON.stringify({
          bestDungeonScore: store.bestDungeonScore,
          bestClearedFloors: store.bestClearedFloors,
          bestAllClear: Boolean(store.bestAllClear),
          history: (store.history || []).slice(0, MAX_HISTORY_ITEMS),
        })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  function recordCompletedDungeonRun(runEntry, storage = typeof window !== "undefined" ? window.localStorage : null) {
    const store = loadDungeonHistoryStore(storage);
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
    saveDungeonHistoryStore(store, storage);
    return { isNewRecord, bestDungeonScore: store.bestDungeonScore };
  }

  function buildDungeonShareText(record, publicUrl = PUBLIC_URL) {
    const rankTitle =
      record.rankTitle ||
      getDungeonRankInfo(record.clearedFloors, record.allClear).title;

    if (record.allClear) {
      return [
        "Iro-Guesser -名画編-【ダンジョンモード】",
        `50F / 50F ALL CLEAR!【${rankTitle}】`,
        `✨ PERFECT: ${record.perfectCount} / ${DUNGEON_FLOORS}`,
        "#IroGuesser",
        publicUrl,
      ].join("\n");
    }

    const defeat = record.defeatRound || {};
    const emoji = defeat.emoji || "🎨";
    const defeatTitle = defeat.title || "---";
    return [
      "Iro-Guesser -名画編-【ダンジョンモード】",
      `${record.clearedFloors}F / ${DUNGEON_FLOORS}F【${rankTitle}】`,
      `✨ PERFECT: ${record.perfectCount}回 ／ 最終問題: ${emoji}${defeatTitle}`,
      "#IroGuesser",
      publicUrl,
    ].join("\n");
  }

  const archivedApi = {
    DUNGEON_FLOORS,
    DUNGEON_MAX_HP,
    DUNGEON_RANK_QUALIFY_FLOORS,
    PERFECT_HEAL_TEXT,
    DUNGEON_HISTORY_STORAGE_KEY,
    DUNGEON_PLAYER_NAME_STORAGE_KEY,
    DUNGEON_FIRESTORE_CONFIG,
    HEART_FULL_PATH,
    HEART_LEFT_HALF_PATH,
    createHeartSvg,
    renderHearts,
    applyDungeonTurn,
    formatDamageText,
    encodeDungeonScore,
    decodeDungeonScore,
    formatDungeonScoreText,
    getDungeonRankInfo,
    createDungeonDeck,
    loadDungeonHistoryStore,
    saveDungeonHistoryStore,
    recordCompletedDungeonRun,
    buildDungeonShareText,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = archivedApi;
  }
  if (root) {
    root.IroGuesserPaintingsDungeonArchive = archivedApi;
  }
})(typeof window !== "undefined" ? window : globalThis);
