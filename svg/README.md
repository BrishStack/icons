# Drawing icons

Each icon is two files, `svg/stroke/<name>.svg` and `svg/fill/<name>.svg`, and everything else is generated from them.

**The signature: round everywhere, with one crisp corner at the lower right.** Containers and objects carry it. Shapes with a natural point (`heart`, arrows, chevrons) are crisp there. Where a crisp corner would hurt recognition or spacing (`settings`, `plus`), leave it out.

- 24 by 24 grid, with the painted area inside 2 to 22. Lines are 1.75 wide with round ends and joins; the crisp corner is `stroke-linejoin="miter"`.
- Each icon fills the size for its kind, listed in `keylines.json`: circle 18, square 17, wide 20 by 15, tall 15 by 20. They then look equal in a row, though they do not measure equal. Symbols such as chevrons may be smaller.
- Other corners have a radius of 3 on large shapes, 2 on medium ones and 1 on small ones. Dots have a radius of 1.25, or up to 1.6 where the dot is a main part of the icon (`more-horizontal`, `rss`).
- At least 1.75 between separate parts, and the same for cuts in fill. The tests measure the size of both styles and the spacing in stroke; look at the cuts in fill yourself.
- Fill is the same silhouette made solid, with details cut out. An icon with nothing to fill gets a 2.5 line instead, and so may the main line beside a solid part (`key`, `wand`).
- When rules conflict: recognisable first, then readable at 16 px, then consistent, then distinctive.
- Draw from the object. Do not trace or adapt another set.
- Logos keep their owner's shape and proportions, so they have no crisp corner and may have less space between parts.

```sh
npm run preview -- trash home      # preview.html, large and at real sizes
npm run similarity -- trash home   # the closest icons in six other sets, to judge by eye
```
