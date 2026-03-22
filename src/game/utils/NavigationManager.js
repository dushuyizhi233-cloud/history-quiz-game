// NavigationManager.js - v2.0
// 导航状态管理器
// 核心约束：已提交的答案不可修改

export default class NavigationManager {
  /**
   * @param {number} totalQuestions - 总题数
   */
  constructor(totalQuestions) {
    this.totalQuestions = totalQuestions;
    this.answers = new Array(totalQuestions).fill(null);     // 每题答案
    this.submitted = new Array(totalQuestions).fill(false);    // 每题是否已提交
    this.currentIndex = 0;
    this.correctFlags = new Array(totalQuestions).fill(false); // 每题是否答对
    this.onChangeCallback = null; // UI 更新回调
  }

  // ========== Getters ==========

  /** 当前题索引（0-based） */
  getCurrentIndex() {
    return this.currentIndex;
  }

  /** 当前题目是否为第一题 */
  isFirstQuestion() {
    return this.currentIndex === 0;
  }

  /** 当前题目是否为最后一题 */
  isLastQuestion() {
    return this.currentIndex === this.totalQuestions - 1;
  }

  /** 是否可以上一题（当前题 > 0） */
  canGoPrev() {
    return this.currentIndex > 0;
  }

  /** 是否可以下一题（当前题 < 最后一题） */
  canGoNext() {
    return this.currentIndex < this.totalQuestions - 1;
  }

  /** 获取当前题已提交的答案（null 表示未答） */
  getCurrentAnswer() {
    return this.answers[this.currentIndex];
  }

  /** 当前题是否已提交（已作答） */
  isCurrentSubmitted() {
    return this.submitted[this.currentIndex];
  }

  /** 当前题是否答对 */
  isCurrentCorrect() {
    return this.correctFlags[this.currentIndex];
  }

  /** 是否全部提交 */
  isAllSubmitted() {
    return this.submitted.every(s => s);
  }

  /** 已提交数量 */
  getSubmittedCount() {
    return this.submitted.filter(s => s).length;
  }

  /** 剩余未作答数量 */
  getRemainingCount() {
    return this.submitted.filter(s => !s).length;
  }

  /** 当前进度（0-1） */
  getProgress() {
    return (this.currentIndex + 1) / this.totalQuestions;
  }

  // ========== Actions ==========

  /**
   * 提交当前题答案（答案锁定，不可修改）
   * @param {number} answerIndex - 选项索引（0-3）
   * @param {number} correctIndex - 正确答案索引
   * @returns {boolean} 是否提交成功（false 表示已提交过）
   */
  submitAnswer(answerIndex, correctIndex) {
    if (this.submitted[this.currentIndex]) {
      return false; // 已提交，不能修改
    }
    this.answers[this.currentIndex] = answerIndex;
    this.submitted[this.currentIndex] = true;
    this.correctFlags[this.currentIndex] = (answerIndex === correctIndex);
    this._notifyChange();
    return true;
  }

  /**
   * 移动到上一题
   * @returns {boolean} 是否成功移动
   */
  goPrev() {
    if (!this.canGoPrev()) return false;
    this.currentIndex--;
    this._notifyChange();
    return true;
  }

  /**
   * 移动到下一题
   * @returns {boolean} 是否成功移动
   */
  goNext() {
    if (!this.canGoNext()) return false;
    this.currentIndex++;
    this._notifyChange();
    return true;
  }

  /**
   * 跳转到指定题目
   * @param {number} index - 目标索引
   * @returns {boolean} 是否成功跳转
   */
  goTo(index) {
    if (index < 0 || index >= this.totalQuestions) return false;
    if (index === this.currentIndex) return true;
    this.currentIndex = index;
    this._notifyChange();
    return true;
  }

  /**
   * 获取作答统计
   * @returns {{ correct: number, wrong: number, total: number, answered: number }}
   */
  getStats() {
    const correct = this.correctFlags.filter(c => c).length;
    const wrong = this.submitted.filter((s, i) => s && !this.correctFlags[i]).length;
    const answered = this.submitted.filter(s => s).length;
    return { correct, wrong, total: this.totalQuestions, answered };
  }

  /**
   * 获取所有错题索引
   * @returns {number[]} 错题索引数组
   */
  getWrongIndices() {
    return this.submitted
      .map((s, i) => (s && !this.correctFlags[i] ? i : -1))
      .filter(i => i >= 0);
  }

  /**
   * 重置所有状态
   */
  reset() {
    this.answers = new Array(this.totalQuestions).fill(null);
    this.submitted = new Array(this.totalQuestions).fill(false);
    this.correctFlags = new Array(this.totalQuestions).fill(false);
    this.currentIndex = 0;
    this._notifyChange();
  }

  /**
   * 注册状态变化回调
   * @param {Function} callback - (manager) => void
   */
  onChange(callback) {
    this.onChangeCallback = callback;
  }

  _notifyChange() {
    if (this.onChangeCallback) {
      this.onChangeCallback(this);
    }
  }
}
