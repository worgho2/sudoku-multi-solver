export default class SudokuNode {
    index: string;
    private i: number;
    private j: number;
    private order: number;
    private wrappedColor: number;
    private neighbors: Map<string, SudokuNode>;
    private boardReference: number[][];

    constructor(data: { i: number; j: number; order: number; boardReference: number[][] }) {
        this.index = `${data.i}_${data.j}`;
        this.i = data.i;
        this.j = data.j;
        this.order = data.order;
        this.wrappedColor = -1;
        this.neighbors = new Map<string, SudokuNode>();
        this.boardReference = data.boardReference;
    }

    get color() {
        return this.wrappedColor;
    }

    setColor(color: number) {
        if (color === -1) {
            return;
        }

        this.wrappedColor = color;
        this.boardReference[this.i][this.j] = color;
    }

    removeColor() {
        this.wrappedColor = -1;
        this.boardReference[this.i][this.j] = -1;
    }

    hasColor() {
        return this.wrappedColor !== -1;
    }

    /**
     * Colors 1..order not used by any neighbor. Used colors are tracked in a bitmask (bit c = color c),
     * which avoids allocating sets on every call; orders go up to 16, so it fits in a 32-bit integer.
     */
    getAvailableColors(): number[] {
        let usedColors = 0;

        for (const neighbor of this.neighbors.values()) {
            const color = neighbor.color;

            if (color >= 1 && color <= this.order) {
                usedColors |= 1 << color;
            }
        }

        const availableColors: number[] = [];

        for (let color = 1; color <= this.order; color++) {
            if ((usedColors & (1 << color)) === 0) {
                availableColors.push(color);
            }
        }

        return availableColors;
    }

    addNeighbor(sudokuNode: SudokuNode) {
        this.neighbors.set(sudokuNode.index, sudokuNode);
    }
}
