# sudoku-multi-solver

[![npm version](https://img.shields.io/npm/v/sudoku-multi-solver.svg)](https://www.npmjs.com/package/sudoku-multi-solver)
[![npm downloads](https://img.shields.io/npm/dm/sudoku-multi-solver.svg)](https://www.npmjs.com/package/sudoku-multi-solver)
[![license](https://img.shields.io/github/license/worgho2/sudoku-multi-solver.svg)](https://github.com/worgho2/sudoku-multi-solver/blob/main/LICENSE)
[![build](https://img.shields.io/github/actions/workflow/status/worgho2/sudoku-multi-solver/build-and-test.yml?branch=main)](https://github.com/worgho2/sudoku-multi-solver/actions/workflows/build-and-test.yml)

A fast, dependency-free **sudoku solver** for JavaScript and TypeScript. It solves the classic 9×9 sudoku and
[19 board patterns](https://github.com/worgho2/sudoku-multi-solver/blob/main/docs/supported-patterns.md) from 4×4 to 16×16, including 6×6, 8×8, 10×10 and 12×12 boards with
**irregular (jigsaw) regions**. Works in **Node.js and in the browser**.

<p>
    <img src="https://raw.githubusercontent.com/worgho2/sudoku-multi-solver/main/docs/assets/patterns/9_regular.svg" alt="9x9 sudoku pattern" width="190" />
    <img src="https://raw.githubusercontent.com/worgho2/sudoku-multi-solver/main/docs/assets/patterns/10_diamond.svg" alt="10x10 diamond irregular sudoku pattern" width="190" />
    <img src="https://raw.githubusercontent.com/worgho2/sudoku-multi-solver/main/docs/assets/patterns/12_ladder.svg" alt="12x12 ladder irregular sudoku pattern" width="190" />
</p>

## Features

-   **19 sudoku patterns**: 4×4, 5×5, 6×6, 7×7, 8×8, 9×9, 10×10, 12×12 and 16×16 (hexadoku), with regular blocks or
    irregular regions. See the [supported patterns](https://github.com/worgho2/sudoku-multi-solver/blob/main/docs/supported-patterns.md).
-   **Node.js and browsers**: ES module and CommonJS builds, no Node.js APIs, no polyfills.
-   **Zero runtime dependencies**, about 5 kB.
-   **TypeScript** types included; pattern ids are type-checked.
-   **Complete search**: always finds a solution when one exists and rejects boards that have none.

## Install

```sh
npm install sudoku-multi-solver
```

```sh
yarn add sudoku-multi-solver
```

```sh
pnpm add sudoku-multi-solver
```

## Usage

```typescript
import SudokuSolver from 'sudoku-multi-solver';

// -1 marks an empty cell
const board = [
    [-1, 3, -1, -1, -1],
    [5, -1, -1, -1, -1],
    [-1, 1, -1, -1, -1],
    [-1, -1, 4, -1, -1],
    [-1, -1, -1, 5, -1],
];

const solution = await new SudokuSolver({ board, pattern: '5_cross' }).solve();

// Or with the fluent API
const sameSolution = await SudokuSolver.from({ board }).setPattern('5_cross').solve();
```

With CommonJS:

```javascript
const SudokuSolver = require('sudoku-multi-solver');
```

In the browser, import it the same way through any bundler (Vite, webpack, Rollup, esbuild, …).

### Boards that use `0` for empty cells

Set `emptyIdentifier` to the value your boards use for empty cells:

```typescript
const solution = await SudokuSolver.from({ board }).setEmptyIdentifier(0).solve();
```

## API

### `new SudokuSolver(options)`

| Option            | Type         | Default       | Description                                                                                                               |
| ----------------- | ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `board`           | `number[][]` | (required)    | N×N board. Filled cells hold digits from 1 to N, empty cells hold `emptyIdentifier`                                       |
| `emptyIdentifier` | `number`     | `-1`          | Value that marks an empty cell. Must be outside 1–N (for example `-1` or `0`)                                             |
| `pattern`         | `string`     | `'9_regular'` | Pattern id, see [supported patterns](https://github.com/worgho2/sudoku-multi-solver/blob/main/docs/supported-patterns.md) |

### `SudokuSolver.from({ board })`

Creates a solver with the default options. Combine it with `setEmptyIdentifier(value)` and `setPattern(id)`, which
return the solver so calls can be chained.

### `solve(): Promise<number[][]>`

Resolves with the solved board. The board passed to the solver is filled in place and returned, so copy it first if you
need to keep the original (for example with `structuredClone(board)`).

When the board has more than one solution, the first solution found is returned.

`solve()` rejects with an `Error` when:

| Message                                                  | Cause                                                      |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| `Input board is invalid`                                 | The board has no solution                                  |
| `Mismatch between choosen pattern order and board order` | The number of board rows differs from the pattern size (N) |

Clues are not checked against each other before solving, so make sure the given digits do not already break a row,
column or region rule.

## Supported patterns

| Size  | Pattern ids                                                             |
| ----- | ----------------------------------------------------------------------- |
| 4×4   | `4_regular`                                                             |
| 5×5   | `5_cross`                                                               |
| 6×6   | `6_brickwall`, `6_ladder`                                               |
| 7×7   | `7_diagonal`                                                            |
| 8×8   | `8_brickwall`, `8_ladder`, `8_cross`                                    |
| 9×9   | `9_regular`                                                             |
| 10×10 | `10_brickwall`, `10_ladder`, `10_ladder_2`, `10_diagonal`, `10_diamond` |
| 12×12 | `12_brickwall`, `12_cross`, `12_ladder`, `12_short_and_long`            |
| 16×16 | `16_regular`                                                            |

Pictures of every pattern are on the [supported patterns](https://github.com/worgho2/sudoku-multi-solver/blob/main/docs/supported-patterns.md) page.

## How it works

The board is modeled as a **graph coloring** problem: each cell is a vertex, two cells are connected when they share a
row, a column or a region, and the digits 1 to N are the colors. The solver runs a **backtracking** search that always
fills the empty cell with the fewest remaining candidates next (the DSatur / minimum remaining values heuristic), using
bitmasks to compute candidates. A cell left without candidates ends that branch immediately.

## Performance

Most puzzles solve in a few milliseconds. Arto Inkala's "world's hardest sudoku" (9×9) takes about 20 ms on a laptop,
in Node.js and in Chrome. Boards with very few clues on the `12_cross` and `12_short_and_long` patterns can take much
longer.

## Contributing

Please read [CONTRIBUTING.md](https://github.com/worgho2/sudoku-multi-solver/blob/main/CONTRIBUTING.md) for the development workflow and the process for submitting pull
requests.

## Versioning

[SemVer](https://semver.org/) is used for versioning. See the [changelog](https://github.com/worgho2/sudoku-multi-solver/blob/main/CHANGELOG.md).

## License

This project is licensed under the MIT License, see the [LICENSE](https://github.com/worgho2/sudoku-multi-solver/blob/main/LICENSE) file for details.
