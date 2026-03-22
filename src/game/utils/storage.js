// storage.js - v2.0
// 增强版存储工具：错题本 v2 + 关卡进度 + v1→v2 数据迁移

// ========== Storage Keys ==========
const KEYS = {
  WRONG_V2: 'historyQuiz_wrongAnswers_v2',    // 错题本 v2
  WRONG_V1: 'historyQuiz_wrongAnswers',         // 错题本 v1（旧版，迁移后删除）
  LEVELS_V1: 'historyQuiz_unlocked_levels',    // 关卡解锁状态 v1
  LEVELS_V2: 'historyQuiz_unlocked_dynasties',  // 朝代解锁状态 v2
  SCORES: 'historyQuiz_scores',                 // 分数记录
  DAILY: 'historyQuiz_dailyChallenge',          // 每日挑战
  PLAYER: 'historyQuiz_playerName',            // 玩家名
};

// ========== 初始化（BootScene 调用）============
export function initStorage() {
  migrateV1ToV2();
  initDynastyUnlocks();
}

/**
 * v1 → v2 数据迁移（一次性）
 * 将旧版错题本升级为 v2 格式
 */
function migrateV1ToV2() {
  try {
    const v1Data = localStorage.getItem(KEYS.WRONG_V1);
    if (!v1Data) return;

    const v1 = JSON.parse(v1Data);
    // 读取现有 v2 数据
    const v2Raw = localStorage.getItem(KEYS.WRONG_V2);
    const v2 = v2Raw ? JSON.parse(v2Raw) : {};

    // 遍历所有玩家
    for (const [playerName, v1List] of Object.entries(v1)) {
      if (!Array.isArray(v1List)) continue;
      if (!v2[playerName]) v2[playerName] = [];

      for (const oldWa of v1List) {
        // 检查是否已在 v2 中（防重复）
        const exists = v2[playerName].some(
          wa => wa.questionId === oldWa.questionId && wa.levelId === oldWa.levelId
        );
        if (exists) continue;

        // 构造 v2 格式
        v2[playerName].push({
          questionId: oldWa.questionId || `q_legacy_${oldWa.levelId}_${oldWa.questionId || '0'}`,
          dynastyId: oldWa.levelId,
          dynastyName: oldWa.levelName || '未知',
          question: oldWa.question || '',
          options: oldWa.options || [],
          answer: oldWa.answer ?? 0,
          selectedAnswer: oldWa.selectedAnswer ?? -1,
          questionType: oldWa.questionType || 'basic',
          explanation: oldWa.explanation || '',
          mastered: oldWa.mastered || false,
          wrongCount: 1,
          firstWrongAt: oldWa.addedAt || Date.now(),
          lastWrongAt: oldWa.addedAt || Date.now(),
          masteredAt: oldWa.mastered ? (oldWa.addedAt || Date.now()) : null,
        });
      }
    }

    localStorage.setItem(KEYS.WRONG_V2, JSON.stringify(v2));
    // 保留 v1 30天后再删除（或立即删除）
    console.log('[Storage] Migrated wrong answers v1→v2');
  } catch (e) {
    console.error('[Storage] Migration error:', e);
  }
}

/**
 * 初始化朝代解锁状态
 * 新用户：只解锁先秦(0)
 */
function initDynastyUnlocks() {
  if (!localStorage.getItem(KEYS.LEVELS_V2)) {
    // 默认只有先秦(0)解锁
    const unlocked = new Array(20).fill(false);
    unlocked[0] = true;
    localStorage.setItem(KEYS.LEVELS_V2, JSON.stringify(unlocked));
  }
}

// ========== 错题本 v2 CRUD ==========

/**
 * 获取玩家所有错题
 * @param {string} playerName
 * @returns {Array}
 */
export function getWrongAnswers(playerName) {
  try {
    const data = localStorage.getItem(KEYS.WRONG_V2);
    if (!data) return [];
    const all = JSON.parse(data);
    return all[playerName] || [];
  } catch { return []; }
}

/**
 * 获取玩家错题数量
 * @param {string} playerName
 * @returns {number}
 */
export function getWrongAnswerCount(playerName) {
  return getWrongAnswers(playerName).length;
}

/**
 * 获取错题数量（按状态）
 * @param {string} playerName
 * @returns {{ total, mastered, unmastered }}
 */
export function getWrongAnswerStats(playerName) {
  const all = getWrongAnswers(playerName);
  return {
    total: all.length,
    mastered: all.filter(wa => wa.mastered).length,
    unmastered: all.filter(wa => !wa.mastered).length,
  };
}

/**
 * 添加错题记录（防重复）
 * 如果题已存在，只增加 wrongCount
 * @param {string} playerName
 * @param {Object} record - v2 错题记录
 */
export function addWrongAnswer(playerName, record) {
  const data = localStorage.getItem(KEYS.WRONG_V2);
  const all = data ? JSON.parse(data) : {};
  if (!all[playerName]) all[playerName] = [];

  const idx = all[playerName].findIndex(
    wa => wa.questionId === record.questionId
  );
  const now = Date.now();

  if (idx >= 0) {
    // 已存在：增加计数，更新最后错误时间
    all[playerName][idx].wrongCount += 1;
    all[playerName][idx].lastWrongAt = now;
    all[playerName][idx].selectedAnswer = record.selectedAnswer ?? all[playerName][idx].selectedAnswer;
    // 如果答对了（selectedAnswer === answer），移除错题
    if (record.selectedAnswer === record.answer) {
      all[playerName].splice(idx, 1);
    }
  } else {
    // 新增
    all[playerName].push({
      questionId: record.questionId,
      dynastyId: record.dynastyId ?? 0,
      dynastyName: record.dynastyName || '未知',
      question: record.question || '',
      options: record.options || [],
      answer: record.answer ?? 0,
      selectedAnswer: record.selectedAnswer ?? -1,
      questionType: record.questionType || 'basic',
      explanation: record.explanation || '',
      mastered: false,
      wrongCount: 1,
      firstWrongAt: now,
      lastWrongAt: now,
      masteredAt: null,
    });
  }

  localStorage.setItem(KEYS.WRONG_V2, JSON.all[playerName]);
}

/**
 * 添加错题（内部使用，自动构造 v2 格式）
 * 由 QuizScene 在答题时调用
 */
export function addWrongAnswerFromQuestion(playerName, question, selectedAnswer) {
  const isCorrect = selectedAnswer === question.answer;
  if (isCorrect) return; // 答对不记录

  addWrongAnswer(playerName, {
    questionId: question.id,
    dynastyId: question.dynastyId ?? 0,
    dynastyName: question.dynastyName || '未知',
    question: question.question,
    options: question.options,
    answer: question.answer,
    selectedAnswer,
    questionType: question.type || 'basic',
    explanation: question.explanation || '',
  });
}

/**
 * 移除错题（答对后调用）
 * @param {string} playerName
 * @param {string} questionId
 */
export function removeWrongAnswer(playerName, questionId) {
  const data = localStorage.getItem(KEYS.WRONG_V2);
  if (!data) return;
  const all = JSON.parse(data);
  if (!all[playerName]) return;
  all[playerName] = all[playerName].filter(wa => wa.questionId !== questionId);
  localStorage.setItem(KEYS.WRONG_V2, JSON.stringify(all));
}

/**
 * 标记错题为已掌握
 * @param {string} playerName
 * @param {string} questionId
 */
export function markMastered(playerName, questionId) {
  const data = localStorage.getItem(KEYS.WRONG_V2);
  if (!data) return;
  const all = JSON.parse(data);
  if (!all[playerName]) return;
  const wa = all[playerName].find(wa => wa.questionId === questionId);
  if (wa) {
    wa.mastered = true;
    wa.masteredAt = Date.now();
    localStorage.setItem(KEYS.WRONG_V2, JSON.stringify(all));
  }
}

/**
 * 标记错题为未掌握（复习时答错）
 * @param {string} playerName
 * @param {string} questionId
 */
export function markUnmastered(playerName, questionId) {
  const data = localStorage.getItem(KEYS.WRONG_V2);
  if (!data) return;
  const all = JSON.parse(data);
  if (!all[playerName]) return;
  const wa = all[playerName].find(wa => wa.questionId === questionId);
  if (wa) {
    wa.mastered = false;
    wa.masteredAt = null;
    localStorage.setItem(KEYS.WRONG_V2, JSON.stringify(all));
  }
}

/**
 * 错题是否已掌握
 * @param {string} playerName
 * @param {string} questionId
 * @returns {boolean}
 */
export function isMastered(playerName, questionId) {
  const wa = getWrongAnswers(playerName).find(wa => wa.questionId === questionId);
  return wa ? wa.mastered : false;
}

/**
 * 清空玩家错题本
 * @param {string} playerName
 */
export function clearWrongAnswers(playerName) {
  const data = localStorage.getItem(KEYS.WRONG_V2);
  if (!data) return;
  const all = JSON.parse(data);
  delete all[playerName];
  localStorage.setItem(KEYS.WRONG_V2, JSON.stringify(all));
}

/**
 * 获取某朝代的错题
 * @param {string} playerName
 * @param {number} dynastyId
 * @returns {Array}
 */
export function getWrongAnswersByDynasty(playerName, dynastyId) {
  return getWrongAnswers(playerName).filter(wa => wa.dynastyId === dynastyId);
}

/**
 * 获取错题（筛选）
 * @param {string} playerName
 * @param {Object} filter - { dynastyId?, mastered?, type? }
 * @returns {Array}
 */
export function getFilteredWrongAnswers(playerName, filter = {}) {
  let list = getWrongAnswers(playerName);
  if (filter.dynastyId !== undefined) {
    list = list.filter(wa => wa.dynastyId === filter.dynastyId);
  }
  if (filter.mastered !== undefined) {
    list = list.filter(wa => wa.mastered === filter.mastered);
  }
  if (filter.type) {
    list = list.filter(wa => wa.questionType === filter.type);
  }
  return list;
}

// ========== 关卡/朝代解锁进度 ==========

/**
 * 获取玩家已解锁朝代列表
 * @returns {boolean[20]}
 */
export function getUnlockedDynasties(playerName) {
  try {
    const data = localStorage.getItem(KEYS.LEVELS_V2);
    if (!data) {
      const unlocked = new Array(20).fill(false);
      unlocked[0] = true;
      return unlocked;
    }
    return JSON.parse(data);
  } catch {
    const unlocked = new Array(20).fill(false);
    unlocked[0] = true;
    return unlocked;
  }
}

/**
 * 解锁下一朝代
 * @param {string} playerName
 * @param {number} currentDynastyId
 */
export function unlockNextDynasty(playerName, currentDynastyId) {
  const unlocked = getUnlockedDynasties(playerName);
  const nextId = currentDynastyId + 1;
  if (nextId < 20 && !unlocked[nextId]) {
    unlocked[nextId] = true;
    localStorage.setItem(KEYS.LEVELS_V2, JSON.stringify(unlocked));
  }
}

/**
 * 获取朝代是否解锁
 * @param {number} dynastyId
 * @returns {boolean}
 */
export function isDynastyUnlocked(dynastyId) {
  const data = localStorage.getItem(KEYS.LEVELS_V2);
  if (!data) return dynastyId === 0;
  try {
    const unlocked = JSON.parse(data);
    return unlocked[dynastyId] === true;
  } catch { return dynastyId === 0; }
}

/**
 * 获取朝代最高星级
 * @param {string} playerName
 * @param {number} dynastyId
 * @returns {number} 0-3
 */
export function getDynastyBestStars(playerName, dynastyId) {
  const scores = JSON.parse(localStorage.getItem(KEYS.SCORES) || '{}');
  const key = `${playerName}_dynasty${dynastyId}`;
  return scores[key] ? scores[key].stars || 0 : 0;
}

/**
 * 保存朝代成绩
 * @param {string} playerName
 * @param {number} dynastyId
 * @param {number} score
 * @param {number} accuracy
 * @param {number} stars
 */
export function saveDynastyScore(playerName, dynastyId, score, accuracy, stars) {
  const scores = JSON.parse(localStorage.getItem(KEYS.SCORES) || '{}');
  const key = `${playerName}_dynasty${dynastyId}`;
  const prev = scores[key];
  // 只保留最高分
  if (!prev || score > prev.score) {
    scores[key] = { score, accuracy, stars };
    localStorage.setItem(KEYS.SCORES, JSON.stringify(scores));
  }
  // 解锁下一朝代
  if (stars > 0) {
    unlockNextDynasty(playerName, dynastyId);
  }
}

// ========== Legacy levels 兼容（用于旧版 scenes）============
// 以下为旧版 levels（0-4）兼容接口

/**
 * 获取旧版关卡解锁状态（levels v1）
 * @returns {boolean[5]}
 */
export function getUnlockedLevels() {
  const v1 = localStorage.getItem(KEYS.LEVELS_V1);
  if (v1) {
    try { return JSON.parse(v1); } catch { /* ignore */ }
  }
  return [true, false, false, false, false];
}

/**
 * 保存旧版关卡解锁状态
 */
export function saveUnlockedLevels(levels) {
  localStorage.setItem(KEYS.LEVELS_V1, JSON.stringify(levels));
}

// ========== Daily Challenge (legacy stubs for DailyChallengeScene) ==========

/**
 * 获取每日挑战数据（legacy）
 */
export function getDailyChallenge() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.DAILY) || '{}');
  } catch { return {}; }
}

/**
 * 保存每日挑战数据（legacy）
 */
export function saveDailyChallenge(data) {
  localStorage.setItem(KEYS.DAILY, JSON.stringify(data));
}

/**
 * 获取连续参与天数（legacy）
 */
export function getPreviousStreak() {
  const data = getDailyChallenge();
  return data.streak || 0;
}

export default {
  // 错题本 v2
  getWrongAnswers,
  getWrongAnswerCount,
  getWrongAnswerStats,
  getFilteredWrongAnswers,
  getWrongAnswersByDynasty,
  addWrongAnswer,
  addWrongAnswerFromQuestion,
  removeWrongAnswer,
  markMastered,
  markUnmastered,
  isMastered,
  clearWrongAnswers,
  // 朝代解锁
  getUnlockedDynasties,
  unlockNextDynasty,
  isDynastyUnlocked,
  getDynastyBestStars,
  saveDynastyScore,
  // Legacy
  getUnlockedLevels,
  saveUnlockedLevels,
  initStorage,
  // Daily Challenge
  getDailyChallenge,
  saveDailyChallenge,
  getPreviousStreak,
};
