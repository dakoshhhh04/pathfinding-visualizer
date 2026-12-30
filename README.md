# Pathfinding Visualizer

Interactive pathfinding visualizer built with **Vanilla JavaScript (ES Modules)**, **HTML5**, and **CSS Grid** — zero external npm dependencies.

> Built to apply concepts from *Design and Analysis of Algorithms* and *WEB Technologies 1 (Front End)*.

## Features
- **4 Graph Search Algorithms**:
  - **BFS** — Guarantees shortest path on an unweighted grid ($O(V + E)$)
  - **Dijkstra's Algorithm** — Weighted shortest-path baseline ($O((V + E)\log V)$)
  - **A\* Search** — Uses Manhattan distance heuristic to prune search space
  - **DFS** — Depth-first exploration (does not guarantee shortest path)
- **Interactive Grid**: Click/drag to draw or erase walls, drag start/target nodes, generate a recursive-division maze or random walls.
- **Live Metrics**: Visited node count, path length, and algorithm compute time in milliseconds.
- **Unit Tests**: Written with Node's built-in `node:test` runner.

## Getting Started

```bash
npm start
# Open http://127.0.0.1:3000
```

## Running Tests

```bash
npm test
```
