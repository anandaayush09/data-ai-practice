import init from '@ironcalc/wasm';
import wasm from '@ironcalc/wasm/wasm_bg.wasm?url';

let ready: Promise<unknown> | null = null;
export const loadSheet = () => (ready ??= init({ module_or_path: wasm }));
