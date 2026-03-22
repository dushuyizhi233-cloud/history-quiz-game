// questionPicker.js - v2.0
// 题目随机抽取工具：Fisher-Yates 洗牌算法
// 抽取规则：每关10题 = 4故事型(story) + 6基础型(basic)

import { dynasties } from '../../data/questions.js';

/**
 * Fisher-Yates 洗牌算法
 * @param {Array} arr - 要洗牌的数组
 * @returns {Array} 洗牌后的新数组（原数组不变）
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 从指定朝代题库抽取10题（4故事型+6基础型）
 * @param {number} dynastyId - 朝代ID (0-19)
 * @param {number} count - 抽取数量（默认10）
 * @param {Object} options - 抽取选项
 * @param {number} options.storyRatio - 故事型比例（默认0.4）
 * @returns {Array} 抽取到的题目数组
 */
export function selectQuestionsForGame(dynastyId, count = 10, options = {}) {
  const { storyRatio = 0.4 } = options;

  const dynasty = dynasties[dynastyId];
  if (!dynasty) {
    console.error(`Dynasty ${dynastyId} not found`);
    return [];
  }

  const allQuestions = dynasty.questions;

  // 分离 story 型和 basic 型
  const storyQuestions = allQuestions.filter(q => q.type === 'story');
  const basicQuestions = allQuestions.filter(q => q.type === 'basic');

  // 计算各类抽取数量
  const storyCount = Math.round(count * storyRatio); // 4
  const basicCount = count - storyCount; // 6

  // 验证题库是否足够
  if (storyQuestions.length < storyCount) {
    console.warn(`Dynasty ${dynastyId} has only ${storyQuestions.length} story questions, need ${storyCount}`);
  }
  if (basicQuestions.length < basicCount) {
    console.warn(`Dynasty ${dynastyId} has only ${basicQuestions.length} basic questions, need ${basicCount}`);
  }

  // 抽取
  const selectedStory = shuffle(storyQuestions).slice(0, storyCount);
  const selectedBasic = shuffle(basicQuestions).slice(0, basicCount);

  // 合并并打乱顺序
  const selected = [...selectedStory, ...selectedBasic];
  const finalOrder = shuffle(selected);

  return finalOrder;
}

/**
 * 获取某朝代的所有题目（用于错题复习）
 * @param {number} dynastyId - 朝代ID
 * @returns {Array} 该朝代的全部题目
 */
export function getQuestionsByDynasty(dynastyId) {
  const dynasty = dynasties[dynastyId];
  return dynasty ? dynasty.questions : [];
}

/**
 * 根据 questionId 查找题目
 * @param {string} questionId - 题目ID（如 "q_0_001"）
 * @returns {Object|null} 题目对象或 null
 */
export function findQuestionById(questionId) {
  for (const dynasty of dynasties) {
    const q = dynasty.questions.find(q => q.id === questionId);
    if (q) return q;
  }
  return null;
}

/**
 * 根据 dynastyId 查找朝代信息
 * @param {number} dynastyId
 * @returns {Object|null}
 */
export function getDynastyById(dynastyId) {
  return dynasties[dynastyId] || null;
}

/**
 * 验证某朝代题库是否可满足抽取比例
 * @param {number} dynastyId - 朝代ID
 * @param {number} storyRatio - 目标故事型比例
 * @returns {boolean} 是否可满足抽取条件
 */
export function validate抽取比例(dynastyId, storyRatio = 0.4) {
  const dynasty = dynasties[dynastyId];
  if (!dynasty) return false;
  const storyCount = dynasty.questions.filter(q => q.type === 'story').length;
  const basicCount = dynasty.questions.filter(q => q.type === 'basic').length;
  const targetStory = Math.round(10 * storyRatio);
  return storyCount >= targetStory && basicCount >= (10 - targetStory);
}

/**
 * 获取所有朝代列表（基本信息）
 * @returns {Array} 朝代信息数组
 */
export function getAllDynasties() {
  return dynasties.map(d => ({
    id: d.id,
    name: d.name,
    icon: d.icon,
    description: d.description,
    era: d.era,
    questionCount: d.questions.length,
    storyCount: d.questions.filter(q => q.type === 'story').length,
    basicCount: d.questions.filter(q => q.type === 'basic').length,
  }));
}

export default {
  selectQuestionsForGame,
  getQuestionsByDynasty,
  findQuestionById,
  getDynastyById,
  validate抽取比例,
  getAllDynasties,
};
