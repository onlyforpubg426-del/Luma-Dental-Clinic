// Cross sections measured against the 1207 × 1303 transparent reference.
// Each row contains height, silhouette bounds, depth center and half depth.
import fs from "node:fs";
const crown = [
  [82, 790, 949, -125, 130],
  [106, 531, 971, -116, 206],
  [130, 432, 1000, -79, 243],
  [164, 233, 1012, -40, 288],
  [200, 193, 1018, -12, 331],
  [270, 158, 1052, 0, 370],
  [337, 141, 1072, 0, 394],
  [426, 127, 1081, 0, 402],
  [500, 136, 1076, 0, 398],
  [578, 161, 1055, 0, 375],
  [660, 203, 1017, 0, 339],
  [738, 251, 954, 0, 296],
  [786, 327, 882, 0, 250],
  [828, 471, 750, 0, 161],
  [849, 577, 643, 0, 72],
];
const leftRoot = [
  [515, 207, 643, 33, 203],
  [632, 213, 641, 22, 268],
  [740, 241, 640, 17, 268],
  [814, 265, 630, 14, 244],
  [876, 290, 599, 10, 210],
  [920, 308, 575, 8, 186],
  [1000, 344, 539, 7, 139],
  [1060, 376, 512, 6, 97],
  [1096, 410, 483, 9, 56],
  [1110, 432, 463, 10, 23],
  [1113, 443, 451, 10, 6],
];
const rightRoot = [
  [519, 603, 1001, -40, 190],
  [636, 590, 1010, -32, 264],
  [740, 598, 977, -20, 269],
  [806, 608, 949, -14, 243],
  [874, 629, 925, -17, 216],
  [921, 650, 908, -14, 192],
  [1000, 686, 875, -18, 142],
  [1060, 719, 842, -14, 88],
  [1096, 752, 812, -11, 46],
  [1106, 769, 795, -10, 19],
  [1109, 778, 786, -10, 5],
];
const top = [
  [125, 434],
  [138, 358],
  [156, 304],
  [186, 254],
  [221, 217],
  [266, 193],
  [329, 178],
  [392, 183],
  [434, 202],
  [493, 177],
  [571, 173],
  [613, 159],
  [681, 119],
  [732, 113],
  [781, 129],
  [830, 108],
  [879, 102],
  [918, 110],
  [949, 130],
  [981, 157],
  [1021, 219],
  [1056, 288],
  [1082, 415],
];
const { min, max, abs, sqrt } = Math;
function at(rows, t, col) {
  let i = 1;
  while (i < rows.length - 1 && t > rows[i][0]) i++;
  const a = rows[i - 1],
    b = rows[i],
    l = rows[max(i - 2, 0)],
    r = rows[min(i + 1, rows.length - 1)];
  const span = b[0] - a[0],
    u = min(1, max(0, (t - a[0]) / span));
  const v = (b[col] - l[col]) / (b[0] - l[0]),
    w = (r[col] - a[col]) / (r[0] - a[0]);
  return (
    a[col] +
    (b[col] - a[col]) * u * u * (3 - 2 * u) +
    span * u * (1 - u) * ((1 - u) * v - u * w)
  );
}
function profile(rows, y) {
  const x0 = at(rows, y, 1),
    x1 = at(rows, y, 2),
    z0 = at(rows, y, 3),
    d = at(rows, y, 4);
  const cx = (x1 + x0) * 0.5,
    w = (x1 - x0) * 0.5;
  const dy = max(rows[0][0] - y, y - rows.at(-1)[0], 0);
  return (x, z) => {
    const u = ((x - cx) / w) ** 2,
      v = ((z - z0) / d) ** 2;
    let section =
      rows === crown
        ? sqrt(0.68 * (u + v) + 0.32 * (u * u + v * v))
        : sqrt(u + v);
    return (section - 1) * min(w, d) + dy;
  };
}
function join(a, b, r) {
  return min(a, b) - max(0, r - abs(a - b)) ** 2 / (4 * r);
}

function layer(y) {
  const body = profile(crown, y),
    left = profile(leftRoot, y),
    right = profile(rightRoot, y);
  return (x, z, roof) => {
    // Split the chewing surface into front and rear cusps along a shallow groove.
    const front =
      177 + ((x - 349) / 74) ** 2 + 72 * Math.exp(-(((x - 513) / 77) ** 2));
    const back =
      103 + ((x - 841) / 60) ** 2 + 51 * Math.exp(-(((x - 772) / 44) ** 2));
    const peaks = join(
      front + (z - 175) ** 2 * 0.0022,
      back + (z + 157) ** 2 * 0.0021,
      42,
    );
    const crownTop = max(
      roof,
      min(
        peaks,
        roof + min((z + 135) ** 2 * 0.002, (z - 143) ** 2 * 0.002 + 64),
      ),
    );
    const furrow =
      45 *
      Math.exp(-(((x - 580 + 0.14 * z) / 78) ** 2)) *
      min(1, max(0, (y - 182) / 250));
    const cap = max(body(x, z) + furrow * abs(z / 410), crownTop - y);
    if (y < 410) return cap;
    const roots = join(left(x, z), right(x, z), 64);
    return y > 900 ? roots : join(cap, roots, 79);
  };
}
// Surface nets: a vertex at the mean edge crossing in each boundary cell.
const step = 9,
  X = 123,
  Y = 133,
  Z = 101,
  S = X * Y;
const field = new Float32Array(S * Z),
  grid = new Int32Array(field.length);
const offsets = [0, 1, X, X + 1, S, S + 1, S + X, S + X + 1],
  stride = [1, X, S];
const positions = [],
  indices = [],
  edges = [];
for (let i = 0; i < 8; i++)
  for (let a = 0; a < 3; a++)
    if (!(i & (1 << a))) edges.push([i, i | (1 << a), a]);
for (let j = 0; j < Y; j++) {
  const fieldAt = layer(j * step);
  for (let i = 0; i < X; i++) {
    const x = 60 + i * step,
      roof = at(top, x, 1);
    for (let k = 0; k < Z; k++)
      field[i + j * X + k * S] = fieldAt(x, k * step - 450, roof);
  }
}
for (let k = 0; k < Z - 1; k++)
  for (let j = 0; j < Y - 1; j++)
    for (let i = 0; i < X - 1; i++) {
      const key = i + j * X + k * S;
      let mask = 0;
      for (let c = 0; c < 8; c++)
        if (field[key + offsets[c]] < 0) mask |= 1 << c;
      if (mask === 0 || mask === 255) continue;
      const point = [0, 0, 0];
      let n = 0;
      for (const [l, r, axis] of edges) {
        if (!(((mask >> l) ^ (mask >> r)) & 1)) continue;
        const v = field[key + offsets[l]],
          b = field[key + offsets[r]];
        point[axis] += v / (v - b);
        for (let q = 0; q < 3; q++) point[q] += (l >> q) & 1;
        n++;
      }
      const id = positions.length / 3;
      grid[key] = id;
      positions.push(
        60 + (i + point[0] / n) * step,
        (j + point[1] / n) * step,
        -450 + (k + point[2] / n) * step,
      );
      for (let a = 0; a < 3; a++) {
        if (!((mask ^ (mask >> (1 << a))) & 1)) continue;
        let u = stride[(a + 1) % 3],
          v = stride[(a + 2) % 3];
        if (mask & 1) [u, v] = [v, u]; // world y axis is inverted when loading
        const p = grid[key - u],
          q = grid[key - u - v],
          r = grid[key - v];
        indices.push(id, p, q, id, q, r);
      }
    }
if (positions.length / 3 >= 65536) throw Error("Mesh exceeds uint16");
const values = Uint16Array.from(positions, (v, i) =>
  Math.round((v + (i % 3 === 2 ? 512 : 0)) * 32),
);
const packed = new Uint16Array([positions.length / 3, ...values, ...indices]);
fs.writeFileSync(
  new URL("../public/assets/molar.bin", import.meta.url),
  Buffer.from(packed.buffer),
);
console.log(positions.length / 3, "vertices", indices.length / 3, "triangles");
