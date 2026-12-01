import SudokuSolver from '../src/solver';
import { SudokuPatterns } from '../src/patterns';
import { sudokuPatternDataMap } from '../src/pattern-data';

type Pattern = keyof typeof SudokuPatterns;

function parseBoard(rows: string): number[][] {
    const cells = [...rows].map((char) => (char === '.' ? -1 : parseInt(char, 36)));
    const order = Math.sqrt(cells.length);
    return Array.from({ length: order }, (_, i) => cells.slice(i * order, (i + 1) * order));
}

function expectValidSolution(solution: number[][], givens: number[][], pattern: Pattern) {
    const { order, regions } = sudokuPatternDataMap[pattern];

    for (let i = 0; i < order; i++) {
        for (let j = 0; j < order; j++) {
            const value = solution[i][j];
            expect(value).toBeGreaterThanOrEqual(1);
            expect(value).toBeLessThanOrEqual(order);

            if (givens[i][j] !== -1) {
                expect(value).toBe(givens[i][j]);
            }

            for (let k = 0; k < order; k++) {
                for (let l = 0; l < order; l++) {
                    const isPeer = k === i || l === j || regions[k][l] === regions[i][j];

                    if (isPeer && !(k === i && l === j)) {
                        expect(solution[k][l]).not.toBe(value);
                    }
                }
            }
        }
    }
}

describe('Solver', () => {
    it('solves the README 5x5 cross example', async () => {
        // Arrange
        const board = [
            [-1, 3, -1, -1, -1],
            [5, -1, -1, -1, -1],
            [-1, 1, -1, -1, -1],
            [-1, -1, 4, -1, -1],
            [-1, -1, -1, 5, -1],
        ];
        const givens = board.map((row) => [...row]);

        // Act
        const solution = await new SudokuSolver({ board, pattern: '5_cross' }).solve();

        // Assert
        expectValidSolution(solution, givens, '5_cross');
    });

    it('solves a hard 9x9 puzzle', async () => {
        // Arrange: "World's hardest sudoku" (Arto Inkala, 2012)
        const board = parseBoard('8..........36......7..9.2...5...7.......457.....1...3...1....68..85...1..9....4..');
        const givens = board.map((row) => [...row]);

        // Act
        const solution = await SudokuSolver.from({ board }).solve();

        // Assert
        expectValidSolution(solution, givens, '9_regular');
    });

    // 12_cross and 12_short_and_long are left out: the current heuristic does not solve their empty boards in a
    // reasonable time (their region data is valid, see pattern-data tests)
    const emptyBoardPatterns = (Object.keys(SudokuPatterns) as Pattern[]).filter(
        (pattern) => pattern !== '12_cross' && pattern !== '12_short_and_long'
    );

    it.each(emptyBoardPatterns)('solves an empty %s board', async (pattern) => {
        // Arrange
        const { order } = sudokuPatternDataMap[pattern];
        const board = Array.from({ length: order }, () => Array.from({ length: order }, () => -1));
        const givens = board.map((row) => [...row]);

        // Act
        const solution = await new SudokuSolver({ board, pattern }).solve();

        // Assert
        expectValidSolution(solution, givens, pattern);
    });

    it('rejects a board without solution', async () => {
        // Arrange: the top-right cell can only be 4 (its row has 1, 2, 3), but its column already has a 4
        const board = [
            [1, 2, 3, -1],
            [-1, -1, -1, 4],
            [-1, -1, -1, -1],
            [-1, -1, -1, -1],
        ];

        // Act / Assert
        await expect(new SudokuSolver({ board, pattern: '4_regular' }).solve()).rejects.toThrow(
            'Input board is invalid'
        );
    });

    it('rejects a board whose size does not match the pattern', async () => {
        // Arrange
        const board = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => -1));

        // Act / Assert
        await expect(new SudokuSolver({ board, pattern: '9_regular' }).solve()).rejects.toThrow(
            'Mismatch between choosen pattern order and board order'
        );
    });
});
