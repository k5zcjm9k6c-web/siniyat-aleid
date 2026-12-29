// Everything is drawn from above, the way you look down at a tray on the floor.
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i * 360) / n)).join("");
export const GIFTS = {
  envelope: ["عيدية", `<rect x='16' y='24' width='68' height='52' rx='4' fill='#1B9AA0'/><path d='M16 28l34 27 34-27v-1a3 3 0 0 0-3-3H19a3 3 0 0 0-3 3z' fill='#147A80'/><path d='M22 76l22-25M78 76L56 51' stroke='#147A80' stroke-width='2'/><circle cx='50' cy='53' r='9' fill='#F3C95B'/><path d='M50 46.500l2 4.500 4.800.4-3.700 3.100 1.200 4.700-4.300-2.600-4.300 2.600 1.200-4.700-3.700-3.100 4.800-.4z' fill='#A86F14'/>`],
  maamoul: ["معمول", `<circle cx='50' cy='50' r='35' fill='#D9A05B'/>${ring(16, (a) => `<circle cx='50' cy='16.500' r='6.500' fill='#EBC184' transform='rotate(${a} 50 50)'/>`)}<circle cx='50' cy='50' r='29' fill='#EBC184'/>${ring(8, (a) => `<path d='M50 47q-7-10 0-21 7 11 0 21' fill='#C98B45' transform='rotate(${a} 50 50)'/>`)}<circle cx='50' cy='50' r='5' fill='#8CBF6A'/>`],
  candy: ["حلاوة", `<g transform='rotate(-24 50 50)'><path d='M29 50L6 33q5 8 1 17 4 9-1 17zM71 50l23-17q-5 8-1 17-4 9 1 17z' fill='#F58CA5'/><ellipse cx='50' cy='50' rx='26' ry='20' fill='#D4304F'/><path d='M38 32q-9 18 0 36M50 30v40M62 32q9 18 0 36' stroke='#FFD9E0' stroke-width='4.500' fill='none'/></g>`],
  coffee: ["قهوة", `<circle cx='50' cy='50' r='37' fill='#fff'/>${ring(12, (a) => `<path d='M50 15l5 6-5 6-5-6z' fill='#1B9AA0' transform='rotate(${a} 50 50)'/>`)}<circle cx='50' cy='50' r='22' fill='#F8DE97'/><circle cx='50' cy='50' r='18.500' fill='#B9822B'/><path d='M38 45q6-9 17-7' stroke='#E3B65F' stroke-width='3' fill='none' stroke-linecap='round'/>`],
  jasmine: ["فل", `<circle cx='50' cy='50' r='27' fill='none' stroke='#5E9A45' stroke-width='9'/>${ring(9, (a) => `<g transform='rotate(${a} 50 50) translate(50 23)'>${ring(5, (b) => `<ellipse cy='-6' rx='4.200' ry='6.500' fill='#fff' stroke='#D9E8CC' stroke-width='.8' transform='rotate(${b})'/>`)}<circle r='2.600' fill='#F3C95B'/></g>`)}`],
  bakhoor: ["بخور", `<rect x='19' y='19' width='62' height='62' rx='7' fill='#6E2350' transform='rotate(45 50 50)'/><rect x='26' y='26' width='48' height='48' rx='4' fill='none' stroke='#F3C95B' stroke-width='3' stroke-dasharray='5 4' transform='rotate(45 50 50)'/><circle cx='50' cy='50' r='19' fill='#2C0A20'/><path d='M40 47l9-5 6 6-6 7zM54 56l7-6 4 6-6 5zM45 59l6-2 2 6-6 2z' fill='#E8542F'/><path d='M44 48l5-3 2 3z' fill='#FFC46B'/>`],
  dates: ["تمر", `<circle cx='50' cy='50' r='37' fill='#147A80'/><circle cx='50' cy='50' r='30' fill='#fff'/>${ring(6, (a) => `<g transform='rotate(${a} 50 50)'><ellipse cx='50' cy='33' rx='7' ry='11' fill='#7A3B1A'/><path d='M48 27q-2 6 0 12' stroke='#B26A3A' stroke-width='2' fill='none' stroke-linecap='round'/></g>`)}<ellipse cx='50' cy='50' rx='7' ry='9' fill='#5C2A12'/>`],
  rose: ["ورد", `${ring(5, (a) => `<path d='M50 50q-16-22 0-40 16 18 0 40' fill='#5E9A45' transform='rotate(${a} 50 50)'/>`)}${ring(5, (a) => `<circle cx='50' cy='34' r='14' fill='#D4304F' transform='rotate(${a + 36} 50 50)'/>`)}${ring(5, (a) => `<circle cx='50' cy='41' r='10' fill='#F0607C' transform='rotate(${a} 50 50)'/>`)}<circle cx='50' cy='50' r='9' fill='#D4304F'/><path d='M45 51q0-6 6-6 5 1 4 6-2 4-6 2' stroke='#FFD9E0' stroke-width='2' fill='none'/>`],
  oud: ["دهن عود", `<rect x='22' y='30' width='56' height='56' rx='9' fill='#F3C95B'/><rect x='29' y='37' width='42' height='42' rx='6' fill='#A65A14'/><path d='M29 52h42v21a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6z' fill='#7A3B1A'/><path d='M50 42l9 16-9 16-9-16z' fill='#F8DE97'/><rect x='41' y='20' width='18' height='12' fill='#A86F14'/><rect x='36' y='9' width='28' height='14' rx='4' fill='#4B1238'/>`],
  cake: ["كيكة", `<circle cx='50' cy='50' r='38' fill='#fff'/>${ring(12, (a) => `<circle cx='50' cy='20' r='7' fill='#F58CA5' transform='rotate(${a} 50 50)'/>`)}<circle cx='50' cy='50' r='27' fill='#FFE9ED'/>${ring(6, (a) => `<circle cx='50' cy='33' r='4.5' fill='#D4304F' transform='rotate(${a} 50 50)'/>`)}<path d='M56 38a13 13 0 1 0 0 24 10 10 0 1 1 0-24' fill='#1B9AA0'/>`],
  balloon: ["بالون", `<path d='M50 74q-7 8 0 13t0 11' stroke='#4B1238' stroke-width='2' fill='none'/><path d='M50 71l-6 8h12z' fill='#2F5FA8'/><ellipse cx='50' cy='41' rx='27' ry='32' fill='#3D7BD0'/><path d='M36 28q4-9 12-10' stroke='#fff' stroke-width='4' fill='none' stroke-linecap='round'/><path d='M50 33l3 6 7 .8-5 4.700 1.300 7-6.300-3.400-6.300 3.400 1.300-7-5-4.700 7-.8z' fill='#F3C95B'/>`],
};
// A present people design themselves: box-colour-ribbon-emblem.
export const BOX = ["#D4304F", "#1B9AA0", "#6E2350", "#F58CA5", "#5E9A45", "#2F5FA8"];
export const RIBBON = ["#F3C95B", "#FFFFFF", "#FFD0DA", "#8FD6D3", "#2C0A20"];
export const EMBLEM = [["قلب", "M50 60l-10-10a6 6 0 0 1 10-7 6 6 0 0 1 10 7z"], ["نجمة", "M50 39l3.300 7.200 7.700.8-5.800 5.200 1.700 7.800-6.900-4-6.900 4 1.700-7.800-5.800-5.200 7.700-.8z"], ["هلال", "M55 40a11 11 0 1 0 0 20 8.500 8.500 0 1 1 0-20"], ["وردة", "M50 50q-6-7 0-12 6 5 0 12 7-6 12 0-5 6-12 0 6 7 0 12-6-5 0-12-7 6-12 0 5-6 12 0"], ["ألماسة", "M43 41h14l5 6-12 14-12-14z"]];
const box = (g) => {
  const [, a, b, c] = g.split("-").map(Number), col = BOX[a], rib = RIBBON[b];
  return `<rect x='14' y='14' width='72' height='72' rx='7' fill='${col}'/><rect x='14' y='14' width='72' height='72' rx='7' fill='none' stroke='#2C0A20' stroke-opacity='.18' stroke-width='5'/><path d='M44 14h12v72H44zM14 44h72v12H14z' fill='${rib}'/><path d='M50 50Q22 40 27 25q13-7 23 25 10-32 23-25 5 15-23 25' fill='${rib}' stroke='${col}' stroke-width='2'/><circle cx='50' cy='50' r='16' fill='${rib}' stroke='${col}' stroke-width='2.5'/><path d='${EMBLEM[c][1]}' fill='${b === 4 ? "#F3C95B" : col}'/>`;
};
const isBox = (g) => /^box-[0-5]-[0-4]-[0-4]$/.test(g);
export const giftName = (g) => isBox(g) ? "هدية" : Object.hasOwn(GIFTS, g) ? GIFTS[g][0] : "حلاوة";
export const inner = (g) => isBox(g) ? box(g) : GIFTS[Object.hasOwn(GIFTS, g) ? g : "candy"][1];
export const giftSvg = (g, attrs = "") => `<svg viewBox='0 0 100 100' aria-hidden='true' ${attrs}>${inner(g)}</svg>`;

// Hexagonal nesting: 19 wells, then 37. More than that lays out another tray.
export function wells(count) {
  const rings = count <= 19 ? 2 : 3;
  const step = [0, 116, 74, 53][rings], size = [0, 100, 68, 50][rings];
  const out = [[250, 250]];
  for (let r = 1; r <= rings; r++) for (let i = 0; i < r * 6; i++) {
    const side = Math.floor(i / r), t = (i % r) / r, p = (k) => [Math.cos((k * Math.PI) / 3 - Math.PI / 2), Math.sin((k * Math.PI) / 3 - Math.PI / 2)];
    const [ax, ay] = p(side), [bx, by] = p(side + 1);
    out.push([250 + step * r * (ax + (bx - ax) * t), 250 + step * r * (ay + (by - ay) * t)]);
  }
  return { size, spots: out };
}
const GEMS = ["#FFFFFF", "#E8558A", "#FFFFFF", "#F9A8C4", "#FFFFFF", "#B79CED"], WELLS = ["#FFE0EA", "#FFF0CC", "#F0E6FF", "#FFD3E1", "#E3F6EC"];
const spark = (x, y, r, c) => `<path class='tw t${c}' d='M${x} ${y - r}q${r * 0.15} ${r * 0.85} ${r} ${r}-${r * 0.85} ${r * 0.15}-${r} ${r}-${r * 0.15}-${r * 0.85}-${r}-${r} ${r * 0.85}-${r * 0.15} ${r}-${r}' fill='#fff'/>`;
// Scalloped gold rim set with gems, a paper lace doily, and candy-coloured wells.
export function plate(count) {
  const { size, spots } = wells(count);
  return `<defs><radialGradient id='br' cx='.36' cy='.28' r='.85'><stop offset='0' stop-color='#FFF0B3'/><stop offset='.5' stop-color='#FFC93C'/><stop offset='1' stop-color='#E08A00'/></radialGradient></defs>
<circle cx='254' cy='260' r='236' fill='#A83A66' opacity='.3'/>${ring(24, (a) => `<circle cx='250' cy='29' r='27' fill='#D98200' transform='rotate(${a} 250 250)'/>`)}${ring(24, (a) => `<circle cx='250' cy='30' r='23' fill='#FFD75E' transform='rotate(${a} 250 250)'/>`)}<circle cx='250' cy='250' r='222' fill='url(#br)'/>
${Array.from({ length: 24 }, (_, i) => `<circle class='gem t${i % 3}' cx='250' cy='31' r='9' fill='${GEMS[i % 6]}' stroke='#fff' stroke-width='2.5' transform='rotate(${i * 15} 250 250)'/>`).join("")}
${ring(36, (a) => `<circle cx='250' cy='58' r='15' fill='#fff' transform='rotate(${a} 250 250)'/><circle cx='250' cy='57' r='5' fill='#FFC93C' transform='rotate(${a} 250 250)'/>`)}<circle cx='250' cy='250' r='190' fill='#fff'/><circle cx='250' cy='250' r='181' fill='none' stroke='#FF9EC0' stroke-width='3' stroke-dasharray='1 9' stroke-linecap='round'/>
${spots.map(([x, y], i) => `<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)})'><circle r='${size * 0.45}' fill='${WELLS[i % 5]}'/><circle r='${size * 0.38}' fill='none' stroke='#fff' stroke-width='2' stroke-dasharray='5 4'/></g>`).join("")}
<g transform='translate(250 462)'><path d='M-6 6L-46 58l22-6 8 16L4 12zM6 6l40 52-22-6-8 16L-4 12z' transform='scale(.62)' fill='#D63C78'/><path d='M0 0Q-58-46-66-10-70 34 0 8 70 34 66-10 58-46 0 0z' fill='#F27BA5' stroke='#D63C78' stroke-width='2.500'/><path d='M-8 2q-28-20-46-14M8 2q28-20 46-14' stroke='#FFD9E6' stroke-width='4' fill='none' stroke-linecap='round'/><ellipse cy='3' rx='13' ry='12' fill='#E8558A' stroke='#D63C78' stroke-width='2.500'/><circle cy='3' r='5' fill='#fff'/></g>
${spark(105, 92, 20, 0)}${spark(405, 118, 15, 1)}${spark(388, 402, 20, 2)}${spark(92, 372, 14, 1)}`;
}
const FLAGS = ["#E8558A", "#F7D27A", "#F9A8C4", "#CDB9F2", "#A9DEC3"];
export const garland = () => `<svg viewBox='0 0 200 62' aria-hidden='true'><path d='M0 4q100 34 200 0' fill='none' stroke='#C98A1B' stroke-width='2'/>${FLAGS.map((c, i) => { const x = 20 + i * 40, t = x / 200, y = 4 + 68 * t * (1 - t); return `<g transform='translate(${x} ${y.toFixed(1)})'><path class='flag t${i % 3}' d='M-14-1h28L0 28z' fill='${c}'/><circle class='flag t${i % 3}' cx='0' cy='9' r='3.500' fill='#fff'/></g>`; }).join("")}</svg>`;
export const balloon = (c) => `<svg viewBox='0 0 40 84' aria-hidden='true'><path d='M20 46q-6 9 0 18t0 18' stroke='#4B1238' stroke-width='1.2' fill='none'/><path d='M20 43l-4 6h8z' fill='${c}'/><ellipse cx='20' cy='23' rx='17' ry='21' fill='${c}'/><path d='M11 17q2-7 7-8' stroke='#fff' stroke-width='3' fill='none' stroke-linecap='round'/></svg>`;
export const lantern = (c) => `<svg viewBox='0 0 60 120' aria-hidden='true'><path d='M30 0v24' stroke='#C98A1B' stroke-width='2'/><circle cx='30' cy='27' r='5' fill='none' stroke='#C98A1B' stroke-width='2.500'/><path d='M14 44q2-13 16-13t16 13z' fill='#F2BE4E'/><path d='M12 44h36l6 24-8 24H14L6 68z' fill='${c}'/><path class='gem' d='M22 50h16l4 18-4 18H22l-4-18z' fill='#FFF6D6'/><path d='M30 58l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z' fill='#F2BE4E'/><path d='M12 92h36l-4 8H16z' fill='#F2BE4E'/><path d='M30 100v8M24 108h12l-2 11H26z' stroke='#C98A1B' fill='${c}'/></svg>`;
const PETAL = ["<path d='M20 4q15 12 0 32Q5 16 20 4z' fill='#F9A8C4'/>", "<path d='M20 34L6 19a8 8 0 0 1 14-10 8 8 0 0 1 14 10z' fill='#F48FB1'/>", "<path d='M20 3l4 13 13 4-13 4-4 13-4-13-13-4 13-4z' fill='#F2BE4E'/>", "<path d='M20 18Q5 4 4 15q0 13 16 6 16 7 16-6-1-11-16 3zM19 21L10 34l6-1 4-8 4 8 6 1-9-13z' fill='#E8558A'/>"];
export const petals = Array.from({ length: 12 }, (_, i) => `<svg viewBox='0 0 40 40'>${PETAL[i % 4]}</svg>`).join("");
export const moon = `<svg viewBox='0 0 80 92' aria-hidden='true'><path d='M40 0v14' stroke='#4B1238' stroke-width='2'/><path d='M50 16a30 30 0 1 0 16 50 25 25 0 1 1-16-50' fill='#FFC93C' stroke='#E08A00' stroke-width='2'/><path d='M53 32l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z' fill='#fff'/></svg>`;
export function traySvg(items, attrs = "") {
  const { size, spots } = wells(items.length);
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 500' ${attrs}>${plate(items.length)}${items.map((g, i) => `<svg x='${spots[i][0] - size / 2}' y='${spots[i][1] - size / 2}' width='${size}' height='${size}' viewBox='0 0 100 100'>${inner(g)}</svg>`).join("")}</svg>`;
}
