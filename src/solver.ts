import SudokuSolverError from './errors';
import SudokuGraph from './graph';
import SudokuNode from './node';
import { SudokuPatterns } from './patterns';

export default class SudokuSolver {
    private board: number[][];
    private emptyIdentifier: number;
    private pattern: keyof typeof SudokuPatterns;

    constructor(data: { board: number[][]; emptyIdentifier?: number; pattern?: keyof typeof SudokuPatterns }) {
        this.board = data.board;
        this.emptyIdentifier = data.emptyIdentifier ?? -1;
        this.pattern = data.pattern ?? '9_regular';
    }

    static from(data: { board: number[][] }): SudokuSolver {
        return new SudokuSolver({ board: data.board });
    }

    setEmptyIdentifier(emptyIdentifier: number): SudokuSolver {
        this.emptyIdentifier = emptyIdentifier;
        return this;
    }

    setPattern(pattern: keyof typeof SudokuPatterns): SudokuSolver {
        this.pattern = pattern;
        return this;
    }

    async solve(): Promise<number[][]> {
        const graph = new SudokuGraph({
            board: this.board,
            emptyIdentifier: this.emptyIdentifier,
            pattern: this.pattern,
        });

        await graph.initialize();

        const success = this.run(graph);

        if (success === false) {
            throw new SudokuSolverError('InvalidBoard');
        }

        return this.board;
    }

    private run(graph: SudokuGraph): boolean {
        const choice = this.getMostConstrainedNode(graph);

        if (choice === undefined) {
            return true;
        }

        // A node with no available colors makes the loop below a no-op, so the dead end fails right away
        for (const color of choice.availableColors) {
            choice.node.setColor(color);

            if (this.run(graph)) {
                return true;
            } else {
                choice.node.removeColor();
            }
        }

        return false;
    }

    /**
     * Minimum remaining values (MRV): picks the unpainted node with the fewest available colors.
     * Stops scanning early on a node with 0 (dead end) or 1 (forced) available colors.
     */
    private getMostConstrainedNode(graph: SudokuGraph): { node: SudokuNode; availableColors: number[] } | undefined {
        let best: { node: SudokuNode; availableColors: number[] } | undefined;

        for (const node of graph.nodes) {
            if (node.hasColor()) {
                continue;
            }

            const availableColors = node.getAvailableColors();

            if (best === undefined || availableColors.length < best.availableColors.length) {
                best = { node, availableColors };

                if (availableColors.length <= 1) {
                    break;
                }
            }
        }

        return best;
    }
}
