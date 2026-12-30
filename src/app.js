import { bfs, dfs, dijkstra, astar, generateMaze, generateRandomWalls } from './algorithms.js';

const ROWS = 21;
const COLS = 41;

const ALGORITHMS = {
  bfs,
  dfs,
  dijkstra,
  astar,
};

let start = [10, 8];
let end = [10, 32];
let grid = createEmptyGrid();
let cellElements = [];
let activeTimers = [];
let isRunning = false;
let dragMode = null; // 'wall' | 'erase' | 'start' | 'end' | null

const gridEl = document.getElementById('grid');
const algorithmSelect = document.getElementById('algorithm-select');
const speedSelect = document.getElementById('speed-select');
const visualizeBtn = document.getElementById('visualize-btn');
const mazeBtn = document.getElementById('maze-btn');
const wallsBtn = document.getElementById('walls-btn');
const clearPathBtn = document.getElementById('clear-path-btn');
const clearBoardBtn = document.getElementById('clear-board-btn');

const statVisited = document.getElementById('stat-visited');
const statPath = document.getElementById('stat-path');
const statTime = document.getElementById('stat-time');
const statStatus = document.getElementById('stat-status');

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function isStart(r, c) {
  return r === start[0] && c === start[1];
}

function isEnd(r, c) {
  return r === end[0] && c === end[1];
}

function cancelAnimations() {
  for (const id of activeTimers) clearTimeout(id);
  activeTimers = [];
  isRunning = false;
  setControlsDisabled(false);
}

function setControlsDisabled(disabled) {
  visualizeBtn.disabled = disabled;
  mazeBtn.disabled = disabled;
  wallsBtn.disabled = disabled;
}

function updateStats(visitedCount, pathLength, durationMs, statusText) {
  statVisited.textContent = String(visitedCount);
  statPath.textContent = String(pathLength);
  statTime.textContent = `${durationMs} ms`;
  statStatus.textContent = statusText;
}

function renderGrid() {
  gridEl.innerHTML = '';
  gridEl.style.gridTemplateColumns = `repeat(${COLS}, auto)`;
  cellElements = Array.from({ length: ROWS }, () => Array(COLS));

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = String(r);
      cell.dataset.col = String(c);

      if (isStart(r, c)) cell.classList.add('start');
      else if (isEnd(r, c)) cell.classList.add('end');
      else if (grid[r][c] === 1) cell.classList.add('wall');

      cell.addEventListener('pointerdown', (e) => handlePointerDown(e, r, c));
      cell.addEventListener('pointerenter', () => handlePointerEnter(r, c));

      gridEl.appendChild(cell);
      cellElements[r][c] = cell;
    }
  }
}

function refreshSpecialNodes() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const el = cellElements[r][c];
      el.classList.remove('start', 'end');
      if (isStart(r, c)) {
        el.classList.remove('wall');
        grid[r][c] = 0;
        el.classList.add('start');
      } else if (isEnd(r, c)) {
        el.classList.remove('wall');
        grid[r][c] = 0;
        el.classList.add('end');
      }
    }
  }
}

function clearPathClasses() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      cellElements[r][c].classList.remove('visited', 'path');
    }
  }
  updateStats(0, 0, 0, 'Ready');
}

function handlePointerDown(e, r, c) {
  if (isRunning) return;
  e.preventDefault();

  if (isStart(r, c)) {
    dragMode = 'start';
    return;
  }
  if (isEnd(r, c)) {
    dragMode = 'end';
    return;
  }

  dragMode = grid[r][c] === 1 ? 'erase' : 'wall';
  toggleWall(r, c, dragMode === 'wall');
}

function handlePointerEnter(r, c) {
  if (!dragMode || isRunning) return;

  if (dragMode === 'start' && !isEnd(r, c)) {
    start = [r, c];
    refreshSpecialNodes();
    return;
  }
  if (dragMode === 'end' && !isStart(r, c)) {
    end = [r, c];
    refreshSpecialNodes();
    return;
  }
  if (dragMode === 'wall' || dragMode === 'erase') {
    if (isStart(r, c) || isEnd(r, c)) return;
    toggleWall(r, c, dragMode === 'wall');
  }
}

function toggleWall(r, c, makeWall) {
  grid[r][c] = makeWall ? 1 : 0;
  cellElements[r][c].classList.toggle('wall', makeWall);
  cellElements[r][c].classList.remove('visited', 'path');
}

window.addEventListener('pointerup', () => {
  dragMode = null;
});

function visualize() {
  cancelAnimations();
  clearPathClasses();

  const algoName = algorithmSelect.value;
  const speedMs = Number(speedSelect.value);
  const runAlgo = ALGORITHMS[algoName];
  const { visitedOrder, path, found, durationMs } = runAlgo(grid, start, end);

  isRunning = true;
  setControlsDisabled(true);
  updateStats(visitedOrder.length, path.length, durationMs, 'Animating...');

  visitedOrder.forEach(([r, c], idx) => {
    const timer = setTimeout(() => {
      if (!isStart(r, c) && !isEnd(r, c)) {
        cellElements[r][c].classList.add('visited');
      }
      if (idx === visitedOrder.length - 1) {
        animatePath(path, found, speedMs, visitedOrder.length, durationMs);
      }
    }, idx * speedMs);
    activeTimers.push(timer);
  });
}

function animatePath(path, found, speedMs, visitedCount, durationMs) {
  if (!found || path.length === 0) {
    isRunning = false;
    setControlsDisabled(false);
    updateStats(visitedCount, 0, durationMs, 'No path found');
    return;
  }

  path.forEach(([r, c], idx) => {
    const timer = setTimeout(() => {
      if (!isStart(r, c) && !isEnd(r, c)) {
        cellElements[r][c].classList.remove('visited');
        cellElements[r][c].classList.add('path');
      }
      if (idx === path.length - 1) {
        isRunning = false;
        setControlsDisabled(false);
        updateStats(visitedCount, path.length, durationMs, 'Path found');
      }
    }, idx * (speedMs * 1.4));
    activeTimers.push(timer);
  });
}

visualizeBtn.addEventListener('click', visualize);

mazeBtn.addEventListener('click', () => {
  cancelAnimations();
  grid = generateMaze(ROWS, COLS, start, end);
  renderGrid();
  updateStats(0, 0, 0, 'Maze generated');
});

wallsBtn.addEventListener('click', () => {
  cancelAnimations();
  grid = generateRandomWalls(ROWS, COLS, start, end, 0.28);
  renderGrid();
  updateStats(0, 0, 0, 'Random walls');
});

clearPathBtn.addEventListener('click', () => {
  cancelAnimations();
  clearPathClasses();
});

clearBoardBtn.addEventListener('click', () => {
  cancelAnimations();
  grid = createEmptyGrid();
  renderGrid();
  updateStats(0, 0, 0, 'Board cleared');
});

renderGrid();
updateStats(0, 0, 0, 'Ready');
