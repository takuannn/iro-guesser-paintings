(function () {
  "use strict";

  const MODES = {
    normal: {
      mode: "normal",
      defaultCollection: "weekly_rankings_paintings_normal",
      configKey: "normalCollectionName",
      minQualifyScore: 13000,
      maxTotalScore: 15000,
      localRankPrefix: "iroguesser_paintings_normal_v3_local_weekly_ranking_",
      weeklyRegPrefix: "iroguesser_paintings_normal_v3_weekly_reg_",
      weeklyLockKey: "iroguesser_paintings_normal_v3_weekly_lock",
      lockedMessage:
        "満点（15,000pt）10名達成のため、今週のランキング更新は終了しました（次回リセット：日曜 0:00）",
    },
    dungeon: {
      mode: "dungeon",
      defaultCollection: "weekly_rankings_paintings_dungeon",
      configKey: "dungeonCollectionName",
      minQualifyScore: 1000,
      maxTotalScore: 5100,
      localRankPrefix: "iroguesser_paintings_dungeon_local_weekly_ranking_",
      weeklyRegPrefix: "iroguesser_paintings_dungeon_weekly_reg_",
      weeklyLockKey: "iroguesser_paintings_dungeon_weekly_lock",
      lockedMessage:
        "満点（50Fノーミス完全制覇）10名達成のため、今週のランキング更新は終了しました（次回リセット：日曜 0:00）",
    },
  };

  const MAX_NAME_WIDTH = 20;
  const CACHE_TTL_MS = 60 * 1000;
  const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
  const PLAYER_ID_KEY = "iroguesser_paintings_player_id";
  const LEGACY_DUNGEON_PLAYER_ID_KEY = "iroguesser_paintings_dungeon_player_id";

  const cacheByWeek = new Map();
  let sdkPromise = null;

  function normalizeMode(mode) {
    return mode === "dungeon" ? "dungeon" : "normal";
  }

  function getModeConfig(mode = "normal") {
    return MODES[normalizeMode(mode)];
  }

  function getCollectionName(mode = "normal") {
    const mCfg = getModeConfig(mode);
    const cfg = window.IRO_FIREBASE_CONFIG;
    if (cfg && typeof cfg === "object") {
      const specific = cfg[mCfg.configKey];
      if (typeof specific === "string" && specific.trim().length > 0) {
        return specific.trim();
      }
      if (
        mCfg.mode === "normal" &&
        typeof cfg.collectionName === "string" &&
        cfg.collectionName.trim().length > 0
      ) {
        return cfg.collectionName.trim();
      }
    }
    return mCfg.defaultCollection;
  }

  function getLockedMessage(mode = "normal") {
    return getModeConfig(mode).lockedMessage;
  }

  function getMinQualifyScore(mode = "normal") {
    return getModeConfig(mode).minQualifyScore;
  }

  function getMaxTotalScore(mode = "normal") {
    return getModeConfig(mode).maxTotalScore;
  }

  // JST基準で直近の日曜日（getUTCDay() === 0）の日付文字列 YYYY-MM-DD を返す
  function getJstWeekKey(nowMs = Date.now()) {
    const jst = new Date(nowMs + JST_OFFSET_MS);
    const dayOfWeek = jst.getUTCDay();
    const sundayUtc = new Date(
      Date.UTC(
        jst.getUTCFullYear(),
        jst.getUTCMonth(),
        jst.getUTCDate() - dayOfWeek
      )
    );
    const y = sundayUtc.getUTCFullYear();
    const m = String(sundayUtc.getUTCMonth() + 1).padStart(2, "0");
    const d = String(sundayUtc.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // 次回日曜 0:00 JST までのカウントダウン文字列（24時間以上は「○日 HH:MM:SS」、未満は「HH:MM:SS」）
  function getJstWeeklyCountdown(nowMs = Date.now()) {
    const jst = new Date(nowMs + JST_OFFSET_MS);
    const dayOfWeek = jst.getUTCDay();
    const daysUntilNextSunday = 7 - dayOfWeek;
    const nextResetJstAsUtcMs = Date.UTC(
      jst.getUTCFullYear(),
      jst.getUTCMonth(),
      jst.getUTCDate() + daysUntilNextSunday,
      0,
      0,
      0,
      0
    );
    const diffMs = Math.max(0, nextResetJstAsUtcMs - jst.getTime());
    const remSec = Math.max(0, Math.ceil(diffMs / 1000));
    const days = Math.floor(remSec / 86400);
    const remInDay = remSec % 86400;
    const hh = String(Math.floor(remInDay / 3600)).padStart(2, "0");
    const mm = String(Math.floor((remInDay % 3600) / 60)).padStart(2, "0");
    const ss = String(remInDay % 60).padStart(2, "0");
    if (days > 0) {
      return `${days}日 ${hh}:${mm}:${ss}`;
    }
    return `${hh}:${mm}:${ss}`;
  }

  function generateUuidV4() {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getPlayerId() {
    try {
      const existing =
        window.localStorage.getItem(PLAYER_ID_KEY) ||
        window.localStorage.getItem(LEGACY_DUNGEON_PLAYER_ID_KEY);
      if (existing && existing.length >= 8 && existing.length <= 64) {
        if (!window.localStorage.getItem(PLAYER_ID_KEY)) {
          window.localStorage.setItem(PLAYER_ID_KEY, existing);
        }
        return existing;
      }
      const created = generateUuidV4();
      window.localStorage.setItem(PLAYER_ID_KEY, created);
      return created;
    } catch (_err) {
      return generateUuidV4();
    }
  }

  function getWeeklyRegistration(weekId = getJstWeekKey(), mode = "normal") {
    const cfg = getModeConfig(mode);
    try {
      const raw = window.localStorage.getItem(`${cfg.weeklyRegPrefix}${weekId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed.playerId !== "string" ||
        typeof parsed.name !== "string" ||
        typeof parsed.score !== "number"
      ) {
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveWeeklyRegistration(weekId, info, mode = "normal") {
    const cfg = getModeConfig(mode);
    try {
      window.localStorage.setItem(
        `${cfg.weeklyRegPrefix}${weekId}`,
        JSON.stringify(info)
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  function isHalfWidthCodePoint(cp) {
    return (cp >= 0x0020 && cp <= 0x007e) || (cp >= 0xff61 && cp <= 0xff9f);
  }

  function getDisplayWidth(str) {
    let width = 0;
    for (const ch of String(str || "")) {
      const cp = ch.codePointAt(0);
      width += isHalfWidthCodePoint(cp) ? 1 : 2;
    }
    return width;
  }

  function clampDisplayWidth(str, maxWidth = MAX_NAME_WIDTH) {
    let out = "";
    let width = 0;
    const cleaned = String(str || "").replace(/[\r\n\t]+/g, " ").trim();
    for (const ch of cleaned) {
      const cp = ch.codePointAt(0);
      const w = isHalfWidthCodePoint(cp) ? 1 : 2;
      if (width + w > maxWidth) break;
      out += ch;
      width += w;
    }
    return out;
  }

  function sanitizePlayerName(str) {
    const clamped = clampDisplayWidth(str, MAX_NAME_WIDTH).trim();
    return clamped.length > 0 ? clamped : "名無し";
  }

  function isFirebaseConfigured() {
    const cfg = window.IRO_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== "object") return false;
    const vals = [cfg.apiKey, cfg.projectId, cfg.appId];
    return vals.every(
      (v) =>
        typeof v === "string" &&
        v.trim().length > 0 &&
        !v.includes("YOUR_")
    );
  }

  async function ensureFirestore() {
    if (!isFirebaseConfigured()) return null;
    if (!sdkPromise) {
      sdkPromise = (async () => {
        const appMod = await import(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"
        );
        const fsMod = await import(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"
        );
        const app =
          appMod.getApps().length > 0
            ? appMod.getApps()[0]
            : appMod.initializeApp(window.IRO_FIREBASE_CONFIG);
        const db = fsMod.getFirestore(app);
        return { db, fsMod };
      })().catch((err) => {
        sdkPromise = null;
        throw err;
      });
    }
    return sdkPromise;
  }

  function normalizeEntries(rawEntries) {
    if (!Array.isArray(rawEntries)) return [];
    const byPlayer = new Map();
    const legacyList = [];

    for (const e of rawEntries) {
      if (
        !e ||
        typeof e.name !== "string" ||
        typeof e.score !== "number" ||
        !Number.isFinite(e.score)
      ) {
        continue;
      }
      const normalized = {
        playerId:
          typeof e.playerId === "string" && e.playerId.length >= 8
            ? e.playerId.slice(0, 64)
            : "",
        name: sanitizePlayerName(e.name),
        score: Math.round(e.score),
        title: typeof e.title === "string" ? e.title : "",
        updatedAt: typeof e.updatedAt === "number" ? e.updatedAt : Date.now(),
      };

      if (normalized.playerId) {
        const prev = byPlayer.get(normalized.playerId);
        // 真に高いスコアのときのみ上書き。同点は先着順(updatedAt小)を保護する
        if (
          !prev ||
          normalized.score > prev.score ||
          (normalized.score === prev.score && normalized.updatedAt < prev.updatedAt)
        ) {
          byPlayer.set(normalized.playerId, normalized);
        }
      } else {
        normalized.playerId = "legacy-anon";
        legacyList.push(normalized);
      }
    }

    return [...byPlayer.values(), ...legacyList]
      .sort((a, b) => b.score - a.score || a.updatedAt - b.updatedAt)
      .slice(0, 10);
  }

  function isEntriesLocked(entries, mode = "normal") {
    const cfg = getModeConfig(mode);
    return (
      Array.isArray(entries) &&
      entries.length >= 10 &&
      Number(entries[9] && entries[9].score) >= cfg.maxTotalScore
    );
  }

  function getWeeklyLock(weekId = getJstWeekKey(), mode = "normal") {
    const cfg = getModeConfig(mode);
    try {
      const raw = window.localStorage.getItem(cfg.weeklyLockKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.locked !== true || parsed.weekId !== weekId) {
        return null;
      }
      const entries = normalizeEntries(parsed.entries);
      if (!isEntriesLocked(entries, cfg.mode)) return null;
      return { weekId, entries, locked: true, rankMode: cfg.mode };
    } catch (_err) {
      return null;
    }
  }

  function saveWeeklyLock(weekId, entries, mode = "normal") {
    const cfg = getModeConfig(mode);
    const normalized = normalizeEntries(entries);
    if (!isEntriesLocked(normalized, cfg.mode)) return false;
    try {
      window.localStorage.setItem(
        cfg.weeklyLockKey,
        JSON.stringify({ weekId, entries: normalized, locked: true })
      );
      return true;
    } catch (_err) {
      return false;
    }
  }

  function loadLocalEntries(weekId, mode = "normal") {
    const cfg = getModeConfig(mode);
    try {
      const raw = window.localStorage.getItem(`${cfg.localRankPrefix}${weekId}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return normalizeEntries(parsed && parsed.entries);
    } catch (_err) {
      return [];
    }
  }

  function saveLocalEntries(weekId, entries, mode = "normal") {
    const cfg = getModeConfig(mode);
    try {
      window.localStorage.setItem(
        `${cfg.localRankPrefix}${weekId}`,
        JSON.stringify({ entries })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  async function fetchWeeklyRanking(forceRefresh = false, mode = "normal") {
    const cfg = getModeConfig(mode);
    const weekId = getJstWeekKey();
    const cacheKey = `${cfg.mode}:${weekId}`;

    // 満点10名ロック済みの場合はFirestore参照を一切行わずlocalStorage確定TOP10のみを返す
    const lock = getWeeklyLock(weekId, cfg.mode);
    if (lock) {
      const result = {
        weekId,
        rankMode: cfg.mode,
        entries: lock.entries.slice(),
        mode: "locked_cache",
        locked: true,
        fromCache: true,
      };
      cacheByWeek.set(cacheKey, { ...result, fetchedAt: Date.now() });
      return result;
    }

    const cached = cacheByWeek.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return {
        weekId,
        rankMode: cfg.mode,
        entries: cached.entries.slice(),
        mode: cached.mode,
        locked: Boolean(cached.locked),
        fromCache: true,
      };
    }

    if (!isFirebaseConfigured()) {
      const entries = loadLocalEntries(weekId, cfg.mode);
      const locked = isEntriesLocked(entries, cfg.mode);
      if (locked) saveWeeklyLock(weekId, entries, cfg.mode);
      const result = {
        weekId,
        rankMode: cfg.mode,
        entries,
        mode: "local_demo",
        locked,
        fetchedAt: Date.now(),
      };
      cacheByWeek.set(cacheKey, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, getCollectionName(cfg.mode), weekId);
      const snap = await fsMod.getDoc(ref);
      const entries = snap.exists() ? normalizeEntries(snap.data().entries) : [];
      const locked = isEntriesLocked(entries, cfg.mode);
      if (locked) saveWeeklyLock(weekId, entries, cfg.mode);
      const result = {
        weekId,
        rankMode: cfg.mode,
        entries,
        mode: "firestore",
        locked,
        fetchedAt: Date.now(),
      };
      cacheByWeek.set(cacheKey, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    } catch (_err) {
      const fallbackEntries = cached
        ? cached.entries.slice()
        : loadLocalEntries(weekId, cfg.mode);
      return {
        weekId,
        rankMode: cfg.mode,
        entries: fallbackEntries,
        mode: "offline",
        locked: isEntriesLocked(fallbackEntries, cfg.mode),
        fromCache: false,
      };
    }
  }

  async function submitWeeklyRanking({ mode = "normal", name, score, title }) {
    const cfg = getModeConfig(mode);
    const intScore = Math.round(Number(score) || 0);
    if (intScore < cfg.minQualifyScore || intScore > cfg.maxTotalScore) {
      return {
        ok: false,
        rankMode: cfg.mode,
        reason: "below_threshold",
        ranked: false,
        rank: -1,
        entries: [],
        locked: false,
      };
    }

    const weekId = getJstWeekKey();
    const cacheKey = `${cfg.mode}:${weekId}`;
    const lock = getWeeklyLock(weekId, cfg.mode);
    if (lock) {
      return {
        ok: false,
        rankMode: cfg.mode,
        reason: "week_locked",
        locked: true,
        ranked: false,
        rank: -1,
        entries: lock.entries.slice(),
        weekId,
        mode: "locked_cache",
      };
    }

    const playerId = getPlayerId();
    const safeName = sanitizePlayerName(name);
    const newEntry = {
      playerId,
      name: safeName,
      score: intScore,
      title: typeof title === "string" ? title : "",
      updatedAt: Date.now(),
    };

    if (!isFirebaseConfigured()) {
      const current = loadLocalEntries(weekId, cfg.mode);
      if (isEntriesLocked(current, cfg.mode)) {
        saveWeeklyLock(weekId, current, cfg.mode);
        return {
          ok: false,
          rankMode: cfg.mode,
          reason: "week_locked",
          locked: true,
          ranked: false,
          rank: -1,
          entries: current.slice(),
          weekId,
          mode: "locked_cache",
          playerId,
          name: safeName,
        };
      }

      const existingMine = current.find((e) => e.playerId === playerId);
      const shouldUpdate = !existingMine || intScore > existingMine.score;
      const next = shouldUpdate
        ? normalizeEntries([...current, newEntry])
        : current.slice();
      const rankIdx = next.findIndex((e) => e.playerId === playerId);
      const updatedMine =
        shouldUpdate &&
        rankIdx >= 0 &&
        next[rankIdx].updatedAt === newEntry.updatedAt;

      if (updatedMine) {
        saveLocalEntries(weekId, next, cfg.mode);
      }

      const locked = isEntriesLocked(next, cfg.mode);
      if (locked) saveWeeklyLock(weekId, next, cfg.mode);

      const prevReg = getWeeklyRegistration(weekId, cfg.mode);
      saveWeeklyRegistration(
        weekId,
        {
          playerId,
          name: safeName,
          score: Math.max(intScore, (prevReg && prevReg.score) || 0),
        },
        cfg.mode
      );

      const resMode = "local_demo";
      cacheByWeek.set(cacheKey, {
        weekId,
        rankMode: cfg.mode,
        entries: next,
        mode: resMode,
        locked,
        fetchedAt: Date.now(),
      });
      return {
        ok: true,
        rankMode: cfg.mode,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: next.slice(),
        weekId,
        mode: resMode,
        locked,
        playerId,
        name: safeName,
      };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, getCollectionName(cfg.mode), weekId);
      let rankIdx = -1;
      let lockedByServer = false;

      const finalEntries = await fsMod.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.exists() ? normalizeEntries(snap.data().entries) : [];
        if (isEntriesLocked(current, cfg.mode)) {
          lockedByServer = true;
          return current;
        }
        const existingMine = current.find((e) => e.playerId === playerId);
        if (existingMine && intScore <= existingMine.score) {
          rankIdx = current.findIndex((e) => e.playerId === playerId);
          return current;
        }
        const next = normalizeEntries([...current, newEntry]);
        rankIdx = next.findIndex((e) => e.playerId === playerId);
        const updatedMine =
          rankIdx >= 0 && next[rankIdx].updatedAt === newEntry.updatedAt;
        if (updatedMine) {
          tx.set(ref, { entries: next });
          return next;
        }
        return current;
      });

      const locked = lockedByServer || isEntriesLocked(finalEntries, cfg.mode);
      if (locked) saveWeeklyLock(weekId, finalEntries, cfg.mode);

      if (lockedByServer) {
        cacheByWeek.set(cacheKey, {
          weekId,
          rankMode: cfg.mode,
          entries: finalEntries,
          mode: "locked_cache",
          locked: true,
          fetchedAt: Date.now(),
        });
        return {
          ok: false,
          rankMode: cfg.mode,
          reason: "week_locked",
          locked: true,
          ranked: false,
          rank: -1,
          entries: finalEntries.slice(),
          weekId,
          mode: "locked_cache",
          playerId,
          name: safeName,
        };
      }

      const prevReg = getWeeklyRegistration(weekId, cfg.mode);
      saveWeeklyRegistration(
        weekId,
        {
          playerId,
          name: safeName,
          score: Math.max(intScore, (prevReg && prevReg.score) || 0),
        },
        cfg.mode
      );

      const resMode = "firestore";
      cacheByWeek.set(cacheKey, {
        weekId,
        rankMode: cfg.mode,
        entries: finalEntries,
        mode: resMode,
        locked,
        fetchedAt: Date.now(),
      });
      return {
        ok: true,
        rankMode: cfg.mode,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: finalEntries.slice(),
        weekId,
        mode: resMode,
        locked,
        playerId,
        name: safeName,
      };
    } catch (_err) {
      return {
        ok: false,
        rankMode: cfg.mode,
        reason: "network_error",
        ranked: false,
        rank: -1,
        entries: [],
        weekId,
        mode: "offline",
        locked: false,
        playerId,
        name: safeName,
      };
    }
  }

  async function autoUpdateWeeklyRankingIfHigher({
    mode = "normal",
    score,
    title,
  }) {
    const cfg = getModeConfig(mode);
    const intScore = Math.round(Number(score) || 0);
    if (intScore < cfg.minQualifyScore || intScore > cfg.maxTotalScore) {
      return {
        ok: false,
        rankMode: cfg.mode,
        skipped: true,
        reason: "below_threshold",
      };
    }
    const weekId = getJstWeekKey();
    const lock = getWeeklyLock(weekId, cfg.mode);
    if (lock) {
      return {
        ok: false,
        rankMode: cfg.mode,
        skipped: true,
        reason: "week_locked",
        locked: true,
        entries: lock.entries.slice(),
        weekId,
      };
    }
    const playerId = getPlayerId();
    const prev = getWeeklyRegistration(weekId, cfg.mode);
    if (!prev || prev.playerId !== playerId) {
      return {
        ok: false,
        rankMode: cfg.mode,
        skipped: true,
        reason: "not_registered_this_week",
      };
    }
    if (intScore <= prev.score) {
      return { ok: true, rankMode: cfg.mode, skipped: true, reason: "not_higher", prev };
    }
    const res = await submitWeeklyRanking({
      mode: cfg.mode,
      name: prev.name,
      score: intScore,
      title,
    });
    return { ...res, skipped: false, name: prev.name };
  }

  window.IroGuesserRanking = {
    MIN_QUALIFY_SCORE: MODES.normal.minQualifyScore,
    MAX_TOTAL_SCORE: MODES.normal.maxTotalScore,
    NORMAL_MIN_QUALIFY_SCORE: MODES.normal.minQualifyScore,
    NORMAL_MAX_TOTAL_SCORE: MODES.normal.maxTotalScore,
    DUNGEON_MIN_QUALIFY_SCORE: MODES.dungeon.minQualifyScore,
    DUNGEON_MAX_TOTAL_SCORE: MODES.dungeon.maxTotalScore,
    MAX_NAME_WIDTH,
    LOCKED_MESSAGE: MODES.normal.lockedMessage,
    getModeConfig,
    getCollectionName,
    getLockedMessage,
    getMinQualifyScore,
    getMaxTotalScore,
    getJstWeekKey,
    getJstWeeklyCountdown,
    getPlayerId,
    getWeeklyRegistration,
    isEntriesLocked,
    getWeeklyLock,
    saveWeeklyLock,
    getDisplayWidth,
    clampDisplayWidth,
    sanitizePlayerName,
    isFirebaseConfigured,
    fetchWeeklyRanking,
    submitWeeklyRanking,
    autoUpdateWeeklyRankingIfHigher,
  };
})();
