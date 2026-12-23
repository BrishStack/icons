import { expect, test } from 'vitest';

test('every entry point without JSX loads where there is no DOM', async () => {
  expect(globalThis.document).toBeUndefined();
  await import('../src/element.js');
  await import('../src/element-all.js');
  const { hasIcon } = await import('../src/index.js');
  expect(hasIcon('trash')).toBe(true);
});
