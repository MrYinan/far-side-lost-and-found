// Shift state for one run: chapter, oxygen clock, combo, hints, score.
// Pure logic with no DOM, so the rules read in one place.

import { CHAPTERS, differencePoint } from "./levels.js";

export const FIND_BONUS_SECONDS = 6;
export const MISS_PENALTY_SECONDS = 4;
export const HINTS_PER_CHAPTER = 3;
export const CHAPTER_SECONDS = 180;

export class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.chapterIndex = 0;
    this.totalScore = 0;
    this.bestCombo = 0;
    this.startChapter(0);
  }

  startChapter(index) {
    this.chapterIndex = index;
    this.found = new Set();
    this.combo = 0;
    this.hintsLeft = HINTS_PER_CHAPTER;
    this.secondsLeft = CHAPTER_SECONDS;
    this.chapterScore = 0;
    this.misses = 0;
    this.paused = false;
    this.finished = false;
  }

  get chapter() {
    return CHAPTERS[this.chapterIndex];
  }

  get remaining() {
    return this.chapter.differences.length - this.found.size;
  }

  get isLastChapter() {
    return this.chapterIndex === CHAPTERS.length - 1;
  }

  tick(seconds = 1) {
    if (this.paused || this.finished) return "idle";
    this.secondsLeft -= seconds;
    if (this.secondsLeft <= 0) {
      this.secondsLeft = 0;
      this.finished = true;
      return "out-of-oxygen";
    }
    return "running";
  }

  // Returns { result: "found" | "already" | "miss", difference?, points? }
  guess(x, y) {
    if (this.paused || this.finished) return { result: "idle" };
    for (const difference of this.chapter.differences) {
      const point = differencePoint(this.chapter, difference);
      const distance = Math.hypot(x - point.x, y - point.y);
      if (distance <= point.r) {
        if (this.found.has(difference.id)) return { result: "already", difference };
        return this.registerFind(difference);
      }
    }
    this.combo = 0;
    this.misses += 1;
    this.secondsLeft = Math.max(0, this.secondsLeft - MISS_PENALTY_SECONDS);
    if (this.secondsLeft === 0) this.finished = true;
    return { result: "miss" };
  }

  registerFind(difference) {
    this.found.add(difference.id);
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const points = 100 + (this.combo - 1) * 25;
    this.chapterScore += points;
    this.totalScore += points;
    this.secondsLeft += FIND_BONUS_SECONDS;
    if (this.remaining === 0) this.finished = true;
    return { result: "found", difference, points };
  }

  useHint() {
    if (this.hintsLeft <= 0 || this.finished) return null;
    const next = this.chapter.differences.find((d) => !this.found.has(d.id));
    if (!next) return null;
    this.hintsLeft -= 1;
    this.combo = 0;
    return next;
  }

  chapterComplete() {
    return this.remaining === 0;
  }

  advance() {
    if (this.isLastChapter) return false;
    this.startChapter(this.chapterIndex + 1);
    return true;
  }

  summary() {
    return {
      score: this.totalScore,
      bestCombo: this.bestCombo,
      chapters: CHAPTERS.length,
      differences: CHAPTERS.reduce((sum, c) => sum + c.differences.length, 0),
    };
  }
}
