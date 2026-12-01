import { sudokuPatternRegions } from './pattern-regions';
import { SudokuPatterns } from './patterns';

export type SudokuPatternData = {
    order: number;
    /** One string per board row; each character is the base-36 index of the cell's region (block) */
    regions: readonly string[];
};

export const sudokuPatternDataMap = Object.fromEntries(
    Object.entries(sudokuPatternRegions).map(([pattern, regions]) => [pattern, { order: regions.length, regions }])
) as { [k in keyof typeof SudokuPatterns]: SudokuPatternData };
