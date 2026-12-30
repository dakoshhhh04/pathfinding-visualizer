import test from 'node:test';
import assert from 'node:assert/strict';
import { bfs, dfs, dijkstra, astar } from '../src/algorithms.js';

function makeGrid(rows, cols, walls = []) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (const [r, c] of walls) {
    grid[r][c] = 1;
  }
  return grid;
}

function assertContiguousPath(grid, path, start, end) {
  assert.ok(path.length > 0, 'Path should not be empty');
  assert.deepEqual(path[0], start, 'Path should begin at start');
  assert.deepEqual(path[path.length - 1], end, 'Path should end at target');

  for (let i = 0; i < path.length; i++) {
    const [r, c] = path[i];
    assert.equal(grid[r][c], 0, `Cell (${r},${c}) in path must not be a wall`);
    if (i > 0) {
      const [pr, pc] = path[i - 1];
      const dist = Math.abs(r - pr) + Math.abs(c - pc);
      assert.equal(dist, 1, 'Consecutive cells in path must be 4-connected neighbors');
    }
  }
}

test('BFS, Dijkstra, and A* find exact shortest path on open grid', () => {
  const grid = makeGrid(6, 6);
  const start = [0, 0];
  const end = [4, 5]; // Manhattan distance = 9, so 10 cells in path

  for (const fn of [bfs, dijkstra, astar]) {
    const res = fn(grid, start, end);
    assert.equal(res.found, true);
    assert.equal(res.path.length, 10);
    assertContiguousPath(grid, res.path, start, end);
  }
});

test('BFS, Dijkstra, and A* navigate around walls with shortest path', () => {
  const walls = [
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
  ];
  const grid = makeGrid(5, 5, walls);
  const start = [0, 0];
  const end = [0, 4];

  for (const fn of [bfs, dijkstra, astar]) {
    const res = fn(grid, start, end);
    assert.equal(res.found, true);
    assert.equal(res.path.length, 13);
    assertContiguousPath(grid, res.path, start, end);
  }
});

test('DFS finds a valid contiguous path from start to end', () => {
  const grid = makeGrid(5, 5, [[1, 1], [1, 2], [1, 3]]);
  const start = [0, 0];
  const end = [4, 4];

  const res = dfs(grid, start, end);
  assert.equal(res.found, true);
  assertContiguousPath(grid, res.path, start, end);
});

test('All algorithms return found=false when target is walled off', () => {
  const walls = [
    [0, 1],
    [1, 0],
    [1, 1],
  ];
  const grid = makeGrid(4, 4, walls);
  const start = [0, 0];
  const end = [3, 3];

  for (const fn of [bfs, dfs, dijkstra, astar]) {
    const res = fn(grid, start, end);
    assert.equal(res.found, false);
    assert.deepEqual(res.path, []);
  }
});

test('All algorithms handle start === end gracefully', () => {
  const grid = makeGrid(3, 3);
  const start = [1, 1];

  for (const fn of [bfs, dfs, dijkstra, astar]) {
    const res = fn(grid, start, start);
    assert.equal(res.found, true);
    assert.deepEqual(res.path, [start]);
  }
});
