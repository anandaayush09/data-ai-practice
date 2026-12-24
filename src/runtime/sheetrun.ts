// Excel-style formula checker (IronCalc). The wasm must be initialised by the caller.
import { Model } from '@ironcalc/wasm';

export const ref = (cell: string) => {
  const m = /^([A-Z]+)(\d+)$/.exec(cell)!;
  const col = [...m[1]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  return { row: Number(m[2]), col };
};

/** Fills the sheet and returns the displayed value of any cell. */
export function calculate(data: string[][], inputs: Record<string, string>) {
  const model = new Model('sheet', 'en', 'UTC', 'en');
  data.forEach((row, i) => row.forEach((v, j) => v !== '' && model.setUserInput(0, i + 1, j + 1, v)));
  for (const [cell, v] of Object.entries(inputs)) {
    const { row, col } = ref(cell);
    if (v.trim()) model.setUserInput(0, row, col, v.trim());
  }
  model.evaluate();
  return (cell: string) => {
    const { row, col } = ref(cell);
    return model.getFormattedCellValue(0, row, col);
  };
}

export function checkSheet(data: string[][], inputs: Record<string, string>, answers: Record<string, { expect: string }>) {
  const value = calculate(data, inputs);
  return Object.entries(answers).map(([cell, a]) => {
    const got = value(cell);
    const typed = (inputs[cell] ?? '').trim();
    const problem = !typed.startsWith('=') ? 'Write a formula, starting with =.' : got !== a.expect ? `Got ${got || '(empty)'}.` : null;
    return { cell, got, problem };
  });
}
