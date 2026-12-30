import { createComponent } from '@brishstack/js';
import { renderToString } from '@brishstack/web/server';
import { expect, test } from 'vitest';
import { trash } from '../src/generated/set.js';
import { renderIcon } from '../src/index.js';
import { TrashIcon } from '../src/jsx/index.js';

test('a server writes the same icon', () => {
  const html = renderToString(() => createComponent(TrashIcon, { size: 20, variant: 'fill', label: 'Delete' }));
  const expected = renderIcon(trash, { size: 20, variant: 'fill', label: 'Delete' });
  expect(html.replace(/<!--.*?-->| data-h\w+(="[^"]*")?/g, '')).toBe(expected.replace(/ xmlns="[^"]*"/, ''));
});
