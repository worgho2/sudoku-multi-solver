import SudokuSolverError from './errors';
import { sudokuPatternDataMap } from './pattern-data';
import { SudokuPatterns } from './patterns';
import SudokuNode from './node';

export default class SudokuGraph {
    nodes: SudokuNode[];
    private board: number[][];
    private emptyIdentifier: number;
    private pattern: keyof typeof SudokuPatterns;

    constructor(data: { board: number[][]; emptyIdentifier: number; pattern: keyof typeof SudokuPatterns }) {
        this.nodes = [];
        this.board = data.board;
        this.emptyIdentifier = data.emptyIdentifier;
        this.pattern = data.pattern;
    }

    initialize(): void {
        const patternData = sudokuPatternDataMap[this.pattern];
        const order = patternData.order;
        const regions = patternData.regions;

        if (this.board.length !== order) {
            throw new SudokuSolverError('BoardAndPatternMismatch');
        }

        const nodeMatrix: SudokuNode[][] = Array.from({ length: order }, (_, i) =>
            Array.from({ length: order }, (_, j) => new SudokuNode({ i, j, order, boardReference: this.board }))
        );

        for (let i = 0; i < order; i++) {
            for (let j = 0; j < order; j++) {
                // Two cells are neighbors (can't share a digit) when they share a row, a column or a region
                for (let k = 0; k < order; k++) {
                    for (let l = 0; l < order; l++) {
                        const isSelf = k === i && l === j;
                        const isConstrained = k === i || l === j || regions[k][l] === regions[i][j];

                        if (isConstrained && !isSelf) {
                            nodeMatrix[i][j].addNeighbor(nodeMatrix[k][l]);
                        }
                    }
                }

                nodeMatrix[i][j].setColor(this.board[i][j] === this.emptyIdentifier ? -1 : this.board[i][j]);
            }
        }

        this.nodes = nodeMatrix.flatMap((n) => n);
    }
}
