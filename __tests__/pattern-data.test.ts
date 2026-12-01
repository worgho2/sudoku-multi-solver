import { SudokuPatterns } from '../src/patterns';
import { sudokuPatternDataMap } from '../src/pattern-data';

const availablePatterns = Object.keys(SudokuPatterns) as (keyof typeof SudokuPatterns)[];

describe('Pattern data', () => {
    it.each(availablePatterns)('%s has region data for every cell', (pattern) => {
        // Arrange
        const { order, regions } = sudokuPatternDataMap[pattern];

        // Assert
        expect(order).toBe(parseInt(pattern));
        expect(regions).toHaveLength(order);

        for (const row of regions) {
            expect(row).toHaveLength(order);
        }
    });

    it.each(availablePatterns)('%s regions split the board into `order` regions of `order` cells', (pattern) => {
        // Arrange
        const { order, regions } = sudokuPatternDataMap[pattern];
        const regionSizes = new Map<number, number>();

        // Act
        for (const row of regions) {
            for (const char of row) {
                const regionId = parseInt(char, 36);
                regionSizes.set(regionId, (regionSizes.get(regionId) ?? 0) + 1);
            }
        }

        // Assert
        expect([...regionSizes.keys()].sort((a, b) => a - b)).toEqual(Array.from({ length: order }, (_, i) => i));
        expect([...regionSizes.values()].every((size) => size === order)).toBe(true);
    });
});
