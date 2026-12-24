import { describe, it, expect } from 'vitest';
import { exportBackup, getState, importBackup, mark, opened, resetAll, update } from '../src/progress';

describe('backup', () => {
  it('restores progress even after the lesson was opened again', () => {
    mark('A-x', (m) => { m.checks.explain = true; });
    const file = exportBackup();
    resetAll();
    opened('A-x');
    importBackup(file);
    expect(getState().marks['A-x'].checks.explain).toBe(true);
  });

  it('keeps newer work over an older backup', async () => {
    resetAll();
    mark('A-x', (m) => { m.checks.explain = true; });
    update((s) => { s.drafts.d = { text: 'old', updated: 1 }; });
    const file = exportBackup();
    await new Promise((r) => setTimeout(r, 5));
    mark('A-x', (m) => { m.checks.explain = false; m.checks.answer = true; });
    update((s) => { s.drafts.d = { text: 'new', updated: 2 }; });
    importBackup(file);
    expect(getState().marks['A-x'].checks).toEqual({ explain: false, answer: true });
    expect(getState().drafts.d.text).toBe('new');
  });

  it('refuses a file from somewhere else', () => expect(() => importBackup('{"a":1}')).toThrow());
});
