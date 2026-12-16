// Wiring: renders both panels, routes clicks and keys into GameState,
// keeps the HUD honest, and shows pause / chapter / results veils.

import { GameState } from "./game-state.js";
import { differencePoint } from "./levels.js";
import { renderRoom, drawMarker, drawMiss } from "./scene-renderer.js";
import {
  setSoundEnabled, soundEnabled,
  playFind, playMiss, playHint, playChapterComplete, playGameOver,
} from "./audio.js";

const state = new GameState();
const left = document.querySelector("#scene-left");
const right = document.querySelector("#scene-right");
const veil = document.querySelector("#veil");
const veilTitle = document.querySelector("#veil-title");
const veilText = document.querySelector("#veil-text");
const veilButton = document.querySelector("#veil-btn");
const message = document.querySelector("#message");
const lens = { x: 320, y: 280, visible: false };
let veilAction = null;

function renderChapter() {
  renderRoom(left, state.chapter, false);
  renderRoom(right, state.chapter, true);
  for (const difference of state.chapter.differences) {
    if (!state.found.has(difference.id)) continue;
    const point = differencePoint(state.chapter, difference);
    drawMarker(left, point.x, point.y, point.r);
    drawMarker(right, point.x, point.y, point.r);
  }
  if (lens.visible) {
    for (const svg of [left, right]) {
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      ring.setAttribute("cx", lens.x);
      ring.setAttribute("cy", lens.y);
      ring.setAttribute("r", 34);
      ring.setAttribute("class", "lens-ring");
      svg.appendChild(ring);
    }
  }
  updateHud();
}

function updateHud() {
  document.querySelector("#chapter-label").textContent = state.chapter.title;
  document.querySelector("#found-count").textContent =
    `Found ${state.found.size} / ${state.chapter.differences.length}`;
  document.querySelector("#remaining-count").textContent = `${state.remaining} remain`;
  const oxygen = document.querySelector("#oxygen");
  const totalSeconds = Math.ceil(state.secondsLeft);
  const clock = `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
  oxygen.childNodes[0].textContent = `O₂ ${clock} `;
  document.querySelector("#oxygen-fill").style.width =
    `${Math.min(100, (state.secondsLeft / 180) * 100)}%`;
  oxygen.classList.toggle("low", state.secondsLeft <= 45);
  const combo = document.querySelector("#combo");
  combo.textContent = `Combo ×${state.combo}`;
  combo.classList.toggle("hot", state.combo >= 3);
  document.querySelector("#score").textContent = `Score ${state.totalScore}`;
  const hint = document.querySelector("#hint-btn");
  hint.textContent = `Hint (${state.hintsLeft})`;
  hint.disabled = state.hintsLeft <= 0 || state.finished;
  document.querySelector("#pause-btn").textContent = state.paused ? "Resume" : "Pause";
}

function say(text) {
  message.textContent = text;
}

function showVeil(title, text, buttonLabel, action) {
  veilTitle.textContent = title;
  veilText.textContent = text;
  veilButton.textContent = buttonLabel;
  veilAction = action;
  veil.hidden = false;
}

function hideVeil() {
  veil.hidden = true;
  veilAction = null;
}

function scenePoint(event, svg) {
  const rect = svg.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 640,
    y: ((event.clientY - rect.top) / rect.height) * 560,
  };
}

function handleGuess(x, y, svg) {
  const outcome = state.guess(x, y);
  if (outcome.result === "found") {
    playFind(state.combo);
    say(`${outcome.difference.note} +${outcome.points} pts, +6s oxygen.`);
    renderChapter();
    if (state.chapterComplete()) finishChapter();
  } else if (outcome.result === "already") {
    say("Already found that one.");
  } else if (outcome.result === "miss") {
    playMiss();
    drawMiss(svg, x, y);
    say(`Nothing changed there. −4s oxygen, combo reset.`);
    updateHud();
    if (state.finished) outOfOxygen();
  }
}

function finishChapter() {
  playChapterComplete();
  if (state.isLastChapter) {
    const summary = state.summary();
    showVeil(
      "Shift complete ★★★",
      `All ${summary.differences} lost things found across ${summary.chapters} rooms. ` +
        `Final score ${summary.score}, best combo ×${summary.bestCombo}. ` +
        `The Far Side thanks you for your service.`,
      "Play again",
      () => { state.reset(); hideVeil(); say(state.chapter.intro); renderChapter(); },
    );
  } else {
    showVeil(
      "Room cleared!",
      `${state.chapter.title} complete with ${Math.ceil(state.secondsLeft)}s oxygen to spare. ` +
        `Score so far ${state.totalScore}. Next room is trickier.`,
      "Next room",
      () => { state.advance(); hideVeil(); say(state.chapter.intro); renderChapter(); },
    );
  }
}

function outOfOxygen() {
  playGameOver();
  showVeil(
    "Out of oxygen",
    `${state.remaining} differences stayed hidden in ${state.chapter.title}. ` +
      `Score ${state.totalScore}. The lost things keep their secrets tonight.`,
    "Try the shift again",
    () => { state.reset(); hideVeil(); say(state.chapter.intro); renderChapter(); },
  );
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  if (state.paused) {
    showVeil("Paused", "The pictures are hidden while the shift is paused. No peeking, no oxygen lost.", "Resume", togglePause);
  } else {
    hideVeil();
  }
  updateHud();
}

function useHint() {
  const difference = state.useHint();
  if (!difference) return;
  playHint();
  const point = differencePoint(state.chapter, difference);
  for (const svg of [left, right]) {
    const ring = drawMarker(svg, point.x, point.y, point.r + 14, "marker-ring hint");
    setTimeout(() => ring.remove(), 1600);
  }
  say(`Hint: look near the ${difference.id.split("-")[0]}. Combo reset.`);
  updateHud();
}

for (const svg of [left, right]) {
  svg.addEventListener("click", (event) => {
    const point = scenePoint(event, svg);
    lens.x = point.x;
    lens.y = point.y;
    handleGuess(point.x, point.y, svg);
  });
}

document.querySelector("#hint-btn").addEventListener("click", useHint);
document.querySelector("#pause-btn").addEventListener("click", togglePause);
document.querySelector("#restart-btn").addEventListener("click", () => {
  state.reset();
  hideVeil();
  say(state.chapter.intro);
  renderChapter();
});
document.querySelector("#sound-btn").addEventListener("click", (event) => {
  setSoundEnabled(!soundEnabled());
  event.currentTarget.textContent = soundEnabled() ? "Sound on" : "Sound off";
});
veilButton.addEventListener("click", () => veilAction?.());

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 8 : 24;
  if (event.key === "ArrowLeft") lens.x = Math.max(0, lens.x - step);
  else if (event.key === "ArrowRight") lens.x = Math.min(640, lens.x + step);
  else if (event.key === "ArrowUp") lens.y = Math.max(0, lens.y - step);
  else if (event.key === "ArrowDown") lens.y = Math.min(560, lens.y + step);
  else if (event.key === "Enter" && lens.visible) handleGuess(lens.x, lens.y, right);
  else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "p" || event.key === "Escape") togglePause();
  else if (event.key.toLowerCase() === "r") document.querySelector("#restart-btn").click();
  else return;
  if (event.key.startsWith("Arrow")) {
    lens.visible = true;
    event.preventDefault();
    renderChapter();
  }
});

setInterval(() => {
  const status = state.tick(1);
  if (status === "running") updateHud();
  if (status === "out-of-oxygen") {
    updateHud();
    outOfOxygen();
  }
}, 1000);

say(state.chapter.intro);
renderChapter();
