// Type entry for ESM consumers: the ESM build does `export default SudokuSolver`.
// Re-exports the CommonJS entry: for ESM, the default import of an `export =` module is the class itself.
import SudokuSolver from './index.cjs';

export default SudokuSolver;
