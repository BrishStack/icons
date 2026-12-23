import { expect, test } from 'vitest';
import { getIcon } from '../src/index.js';
import '../src/generated/all.js';

// The names BrishCore uses. Moving it to this package must not change the names in its saved data.
const names =
  'activity alert-circle alert-triangle appearance arrow-down arrow-left arrow-right arrow-up bar-chart bell blocks bold bookmark bot calendar check check-circle chevron-down chevron-left chevron-right chevron-up chevrons-left chevrons-right chevrons-up-down clock close cloud code copy cpu credit-card dashboard database download edit external-link eye eye-off file filter folder gauge git-branch globe grid heading heart help-circle home image info italic key layers link list list-view lock log-out mail map-pin media menu message-square moon more-horizontal more-vertical package pages paperclip paragraph phone plug plugins plus posts puzzle refresh rocket rss save search send server settings share shield shield-check shopping-cart sidebar-collapse sidebar-expand sliders sort-asc sort-desc sparkles star sun tag terminal tools trash trending-up unlock upload users wand webhook workflow zap'.split(
    ' ',
  );

test("BrishCore's 109 names are drawn in both styles", () => {
  expect(names).toHaveLength(109);
  const undrawn = names.filter((name) => {
    const icon = getIcon(name);
    return !(icon && 'stroke' in icon && icon.stroke.length && icon.fill.length);
  });
  expect(undrawn).toEqual([]);
});
