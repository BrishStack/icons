// How alike two drawings are, as black and white pictures of SIZE by SIZE pixels.
export const SIZE = 48;

/** The drawing moved to the middle and scaled to fill the picture. `size` is the width of `ink`. */
export function center(ink, size) {
  let [left, top, right, bottom] = [size, size, -1, -1];
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i]) continue;
    const [x, y] = [i % size, Math.floor(i / size)];
    [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
  }
  const [width, height] = [right - left + 1, bottom - top + 1];
  const scale = Math.max(width, height) / SIZE;
  const out = new Uint8Array(SIZE * SIZE);
  if (right < 0) return out;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const sx = Math.floor(left + width / 2 + (x + 0.5 - SIZE / 2) * scale);
      const sy = Math.floor(top + height / 2 + (y + 0.5 - SIZE / 2) * scale);
      if (sx >= left && sx <= right && sy >= top && sy <= bottom) out[y * SIZE + x] = ink[sy * size + sx];
    }
  }
  return out;
}

function share(ink, other) {
  let [all, found] = [0, 0];
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i]) continue;
    all++;
    found += other[i];
  }
  return all ? found / all : 0;
}

/** From 0 to 1: how much of each drawing lies on the other; the lower of the two. */
export const closeness = (a, b) => Math.min(share(a, b), share(b, a));
