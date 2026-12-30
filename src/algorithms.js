const DIRECTIONS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

function keyOf(r, c) {
  return `${r},${c}`;
}

function sameCell(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

function inBounds(grid, r, c) {
  return r >= 0 && r < grid.length && c >= 0 && c < grid[0].length;
}

function reconstructPath(parent, start, end) {
  const path = [];
  let currKey = keyOf(end[0], end[1]);
  const startKey = keyOf(start[0], start[1]);

  if (!parent.has(currKey) && !sameCell(start, end)) {
    return [];
  }

  let curr = end;
  while (curr) {
    path.push(curr);
    if (keyOf(curr[0], curr[1]) === startKey) break;
    curr = parent.get(keyOf(curr[0], curr[1]));
  }
  path.reverse();
  return path;
}

function runTimed(fn) {
  const t0 = performance.now();
  const result = fn();
  const durationMs = Number((performance.now() - t0).toFixed(3));
  return { ...result, durationMs };
}

/**
 * Breadth-First Search (shortest path on unweighted grid).
 */
export function bfs(grid, start, end) {
  return runTimed(() => {
    if (sameCell(start, end)) {
      return { visitedOrder: [start], path: [start], found: true };
    }

    const queue = [start];
    let head = 0;
    const visited = new Set([keyOf(start[0], start[1])]);
    const parent = new Map();
    const visitedOrder = [];

    while (head < queue.length) {
      const [r, c] = queue[head++];
      visitedOrder.push([r, c]);

      if (r === end[0] && c === end[1]) {
        return {
          visitedOrder,
          path: reconstructPath(parent, start, end),
          found: true,
        };
      }

      for (const [dr, dc] of DIRECTIONS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (inBounds(grid, nr, nc) && grid[nr][nc] !== 1 && !visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, [r, c]);
          queue.push([nr, nc]);
        }
      }
    }

    return { visitedOrder, path: [], found: false };
  });
}

/**
 * Depth-First Search (explores deep branches first, does not guarantee shortest path).
 */
export function dfs(grid, start, end) {
  return runTimed(() => {
    if (sameCell(start, end)) {
      return { visitedOrder: [start], path: [start], found: true };
    }

    const stack = [start];
    const visited = new Set();
    const parent = new Map();
    const visitedOrder = [];

    while (stack.length > 0) {
      const [r, c] = stack.pop();
      const k = keyOf(r, c);
      if (visited.has(k)) continue;

      visited.add(k);
      visitedOrder.push([r, c]);

      if (r === end[0] && c === end[1]) {
        return {
          visitedOrder,
          path: reconstructPath(parent, start, end),
          found: true,
        };
      }

      for (let i = DIRECTIONS.length - 1; i >= 0; i--) {
        const [dr, dc] = DIRECTIONS[i];
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (inBounds(grid, nr, nc) && grid[nr][nc] !== 1 && !visited.has(nk)) {
          if (!parent.has(nk)) {
            parent.set(nk, [r, c]);
          }
          stack.push([nr, nc]);
        }
      }
    }

    return { visitedOrder, path: [], found: false };
  });
}

/**
 * Dijkstra's algorithm on a grid (supports uniform or weighted cells).
 */
export function dijkstra(grid, start, end) {
  return runTimed(() => {
    if (sameCell(start, end)) {
      return { visitedOrder: [start], path: [start], found: true };
    }

    const dist = new Map([[keyOf(start[0], start[1]), 0]]);
    const parent = new Map();
    const visited = new Set();
    const visitedOrder = [];
    const pq = [{ cell: start, cost: 0 }];

    while (pq.length > 0) {
      pq.sort((a, b) => a.cost - b.cost);
      const { cell: [r, c], cost } = pq.shift();
      const k = keyOf(r, c);
      if (visited.has(k)) continue;

      visited.add(k);
      visitedOrder.push([r, c]);

      if (r === end[0] && c === end[1]) {
        return {
          visitedOrder,
          path: reconstructPath(parent, start, end),
          found: true,
        };
      }

      for (const [dr, dc] of DIRECTIONS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (!inBounds(grid, nr, nc) || grid[nr][nc] === 1 || visited.has(nk)) continue;

        const nextCost = cost + 1;
        if (nextCost < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, nextCost);
          parent.set(nk, [r, c]);
          pq.push({ cell: [nr, nc], cost: nextCost });
        }
      }
    }

    return { visitedOrder, path: [], found: false };
  });
}

function manhattan(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

/**
 * A* search using Manhattan distance heuristic.
 */
export function astar(grid, start, end) {
  return runTimed(() => {
    if (sameCell(start, end)) {
      return { visitedOrder: [start], path: [start], found: true };
    }

    const gScore = new Map([[keyOf(start[0], start[1]), 0]]);
    const parent = new Map();
    const closed = new Set();
    const visitedOrder = [];
    const open = [{ cell: start, f: manhattan(start, end), g: 0 }];

    while (open.length > 0) {
      open.sort((a, b) => (a.f !== b.f ? a.f - b.f : a.g - b.g));
      const { cell: [r, c], g } = open.shift();
      const k = keyOf(r, c);
      if (closed.has(k)) continue;

      closed.add(k);
      visitedOrder.push([r, c]);

      if (r === end[0] && c === end[1]) {
        return {
          visitedOrder,
          path: reconstructPath(parent, start, end),
          found: true,
        };
      }

      for (const [dr, dc] of DIRECTIONS) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = keyOf(nr, nc);
        if (!inBounds(grid, nr, nc) || grid[nr][nc] === 1 || closed.has(nk)) continue;

        const tentativeG = g + 1;
        if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          gScore.set(nk, tentativeG);
          parent.set(nk, [r, c]);
          open.push({
            cell: [nr, nc],
            g: tentativeG,
            f: tentativeG + manhattan([nr, nc], end),
          });
        }
      }
    }

    return { visitedOrder, path: [], found: false };
  });
}

export function generateRandomWalls(rows, cols, start, end, density = 0.28) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === start[0] && c === start[1]) || (r === end[0] && c === end[1])) continue;
      if (Math.random() < density) {
        grid[r][c] = 1;
      }
    }
  }
  return grid;
}

/**
 * Generates a structured recursive-division-style maze with guaranteed passages.
 */
export function generateMaze(rows, cols, start, end) {
  const grid = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 || c === 0 || r === rows - 1 || c === cols - 1) {
        grid[r][c] = 1;
      }
    }
  }

  function divide(rStart, rEnd, cStart, cEnd) {
    const height = rEnd - rStart;
    const width = cEnd - cStart;
    if (height < 2 || width < 2) return;

    const horizontal = height >= width;
    if (horizontal) {
      const possibleRows = [];
      for (let r = rStart + 1; r < rEnd; r += 2) possibleRows.push(r);
      if (possibleRows.length === 0) return;

      const wallRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];
      const passageCol = cStart + Math.floor(Math.random() * (width + 1));

      for (let c = cStart; c <= cEnd; c++) {
        if (c !== passageCol) grid[wallRow][c] = 1;
      }

      divide(rStart, wallRow - 1, cStart, cEnd);
      divide(wallRow + 1, rEnd, cStart, cEnd);
    } else {
      const possibleCols = [];
      for (let c = cStart + 1; c < cEnd; c += 2) possibleCols.push(c);
      if (possibleCols.length === 0) return;

      const wallCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];
      const passageRow = rStart + Math.floor(Math.random() * (height + 1));

      for (let r = rStart; r <= rEnd; r++) {
        if (r !== passageRow) grid[r][wallCol] = 1;
      }

      divide(rStart, rEnd, cStart, wallCol - 1);
      divide(rStart, rEnd, wallCol + 1, cEnd);
    }
  }

  divide(1, rows - 2, 1, cols - 2);
  grid[start[0]][start[1]] = 0;
  grid[end[0]][end[1]] = 0;
  return grid;
}
