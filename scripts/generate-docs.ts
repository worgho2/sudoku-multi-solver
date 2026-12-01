import * as fs from 'fs';
import * as path from 'path';
import { sudokuPatternRegions } from '../src/pattern-regions';

type Pattern = keyof typeof sudokuPatternRegions;

const ROOT = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'docs', 'assets', 'patterns');
const PAGE_FILE = path.join(ROOT, 'docs', 'supported-patterns.md');

const CELL_SIZE = 32;
const PADDING = 2;
const COLORS = {
    background: '#ffffff',
    cellLine: '#cbd5e1',
    regionLine: '#0f172a',
};
// Pastel fills; adjacent regions never share a fill (greedy coloring of the region adjacency graph)
const REGION_FILLS = ['#dbeafe', '#fde68a', '#bbf7d0', '#fbcfe8', '#ddd6fe', '#fed7aa', '#a5f3fc', '#e5e7eb'];

function getRegionGrid(pattern: Pattern): number[][] {
    return sudokuPatternRegions[pattern].map((row) => [...row].map((char) => parseInt(char, 36)));
}

function getDisplayName(pattern: Pattern): string {
    const [order, ...words] = pattern.split('_');
    const name = words.map((word) => (word === 'and' ? word : word[0].toUpperCase() + word.slice(1))).join(' ');
    return `${order}x${order} ${name}`;
}

/** "2×3 blocks" when every region is a rectangle of the same size, "Irregular regions" otherwise */
function describeRegions(grid: number[][]): string {
    const order = grid.length;
    const shapes = new Set<string>();

    for (let region = 0; region < order; region++) {
        const cells: [number, number][] = [];
        grid.forEach((row, i) => row.forEach((r, j) => r === region && cells.push([i, j])));
        const rows = Math.max(...cells.map(([i]) => i)) - Math.min(...cells.map(([i]) => i)) + 1;
        const cols = Math.max(...cells.map(([, j]) => j)) - Math.min(...cells.map(([, j]) => j)) + 1;
        shapes.add(rows * cols === cells.length ? `${rows}×${cols}` : 'irregular');
    }

    const [shape] = [...shapes];
    return shapes.size === 1 && shape !== 'irregular' ? `${shape} blocks` : 'Irregular regions';
}

function colorRegions(grid: number[][]): string[] {
    const order = grid.length;
    const adjacent = Array.from({ length: order }, () => new Set<number>());

    for (let i = 0; i < order; i++) {
        for (let j = 0; j < order; j++) {
            for (const [k, l] of [
                [i + 1, j],
                [i, j + 1],
            ]) {
                if (k < order && l < order && grid[k][l] !== grid[i][j]) {
                    adjacent[grid[i][j]].add(grid[k][l]);
                    adjacent[grid[k][l]].add(grid[i][j]);
                }
            }
        }
    }

    const fills: string[] = [];

    for (let region = 0; region < order; region++) {
        const used = new Set([...adjacent[region]].map((r) => fills[r]).filter(Boolean));
        const fill = REGION_FILLS.find((color) => !used.has(color));

        if (fill === undefined) {
            throw new Error('Not enough region fill colors');
        }

        fills[region] = fill;
    }

    return fills;
}

function renderSvg(pattern: Pattern): string {
    const grid = getRegionGrid(pattern);
    const order = grid.length;
    const size = order * CELL_SIZE + PADDING * 2;
    const fills = colorRegions(grid);
    const at = (n: number) => PADDING + n * CELL_SIZE;
    const parts: string[] = [];

    // One path per fill color (cells as squares) keeps the files small
    const cellsByFill = new Map<string, string[]>();

    for (let i = 0; i < order; i++) {
        for (let j = 0; j < order; j++) {
            const fill = fills[grid[i][j]];
            cellsByFill.set(fill, [
                ...(cellsByFill.get(fill) ?? []),
                `M${at(j)} ${at(i)}h${CELL_SIZE}v${CELL_SIZE}h-${CELL_SIZE}z`,
            ]);
        }
    }

    for (const [fill, cells] of cellsByFill) {
        parts.push(`<path fill="${fill}" d="${cells.join('')}"/>`);
    }

    // Thin cell grid
    const gridLines: string[] = [];

    for (let n = 1; n < order; n++) {
        gridLines.push(`M${at(n)} ${at(0)}V${at(order)}`, `M${at(0)} ${at(n)}H${at(order)}`);
    }

    parts.push(`<path d="${gridLines.join('')}" stroke="${COLORS.cellLine}" stroke-width="1"/>`);

    // Region borders: every cell edge that separates two different regions
    const borders: string[] = [];

    for (let i = 0; i < order; i++) {
        for (let j = 0; j < order; j++) {
            if (j + 1 < order && grid[i][j] !== grid[i][j + 1]) {
                borders.push(`M${at(j + 1)} ${at(i)}V${at(i + 1)}`);
            }

            if (i + 1 < order && grid[i][j] !== grid[i + 1][j]) {
                borders.push(`M${at(j)} ${at(i + 1)}H${at(j + 1)}`);
            }
        }
    }

    parts.push(
        `<path d="${borders.join('')}" stroke="${COLORS.regionLine}" stroke-width="3" stroke-linecap="square"/>`,
        `<rect x="${at(0)}" y="${at(0)}" width="${order * CELL_SIZE}" height="${
            order * CELL_SIZE
        }" fill="none" stroke="${COLORS.regionLine}" stroke-width="3"/>`
    );

    const title = `${getDisplayName(pattern)} sudoku pattern (${pattern}): ${describeRegions(grid).toLowerCase()}`;

    return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img">`,
        `<title>${title}</title>`,
        `<rect width="${size}" height="${size}" fill="${COLORS.background}"/>`,
        ...parts,
        '</svg>',
        '',
    ].join('\n');
}

function renderPage(patterns: Pattern[]): string {
    const imagePath = (pattern: Pattern) => `./assets/patterns/${pattern}.svg`;
    const anchor = (pattern: Pattern) => getDisplayName(pattern).toLowerCase().replace(/ /g, '-');

    const tableRows = patterns.map((pattern) => {
        const grid = getRegionGrid(pattern);
        return `| [${getDisplayName(pattern)}](#${anchor(pattern)}) | \`${pattern}\` | ${grid.length}×${
            grid.length
        } | 1–${grid.length} | ${describeRegions(grid)} |`;
    });

    const sections = patterns.map((pattern) => {
        const grid = getRegionGrid(pattern);
        const name = getDisplayName(pattern);
        return [
            `## ${name}`,
            '',
            `-   Pattern id: \`${pattern}\``,
            `-   Board: ${grid.length}×${grid.length}, digits 1 to ${grid.length}`,
            `-   Regions: ${describeRegions(grid)}`,
            '',
            `![${name} sudoku pattern](${imagePath(pattern)})`,
        ].join('\n');
    });

    return [
        '<!-- Generated by scripts/generate-docs.ts from src/pattern-regions.ts, do not edit by hand (run `npm run generate-docs`). -->',
        '',
        '# Supported Patterns',
        '',
        'Every pattern is an N×N board filled with the digits 1 to N, where each **row**, each **column** and each **region**',
        '(the outlined areas below) must contain every digit exactly once. Patterns differ only in the shape of their regions:',
        'classic patterns use rectangular blocks, the others use irregular (jigsaw) regions.',
        '',
        'Pass the pattern id to the solver:',
        '',
        '```typescript',
        "await SudokuSolver.from({ board }).setPattern('12_ladder').solve();",
        '```',
        '',
        '| Pattern | Id | Board | Digits | Regions |',
        '| --- | --- | --- | --- | --- |',
        ...tableRows,
        '',
        ...sections.flatMap((section) => [section, '']),
    ].join('\n');
}

const patterns = Object.keys(sudokuPatternRegions) as Pattern[];

fs.mkdirSync(IMAGES_DIR, { recursive: true });

for (const pattern of patterns) {
    fs.writeFileSync(path.join(IMAGES_DIR, `${pattern}.svg`), renderSvg(pattern));
}

fs.writeFileSync(PAGE_FILE, renderPage(patterns));
console.log(`Generated ${patterns.length} images in ${IMAGES_DIR} and ${PAGE_FILE}`);
