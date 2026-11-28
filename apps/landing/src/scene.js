// The hero pictures and where each laptop screen sits, in the picture's own pixels.
// screen.quad = the screen's four corners: top-left, top-right, bottom-right, bottom-left.
// ink: 'dark' for dark headline text on a pale sky, 'light' for white text on a darker one.
// Pick one with ?scene=<name> in the address (for example localhost:5173/?scene=mj5). DEFAULT is used otherwise.
export const SCENES = {
  orchard: { src: '/v6/scene/orchard.webp', small: '/v6/scene/orchard-sm.webp', w: 1536, h: 1024,
    screen: { quad: [[681, 639], [865, 639], [865, 754], [681, 754]] }, ink: 'dark' },
  mj1: { src: '/v6/scene/mj1.webp', small: '/v6/scene/mj1-sm.webp', w: 2944, h: 1648,
    screen: { quad: [[1627, 1063], [1812, 1062], [1794, 1214], [1602, 1218]] }, ink: 'dark' },
  mj2: { src: '/v6/scene/mj2.webp', small: '/v6/scene/mj2-sm.webp', w: 2944, h: 1648,
    screen: { quad: [[1495, 1105], [1719, 1098], [1737, 1271], [1508, 1276]] }, ink: 'dark' },
  mj3: { src: '/v6/scene/mj3.webp', small: '/v6/scene/mj3-sm.webp', w: 2944, h: 1648,
    screen: { quad: [[1665, 1080], [1958, 1080], [1958, 1289], [1665, 1289]] }, ink: 'dark' },
  mj4: { src: '/v6/scene/mj4.webp', small: '/v6/scene/mj4-sm.webp', w: 2944, h: 1648,
    screen: { quad: [[1391, 1162], [1552, 1162], [1552, 1279], [1391, 1279]] }, ink: 'light',
    // buyer tags hang from these: [x, y, string length in px]
    tags: [[822, 852, 30], [2330, 250, 40], [447, 604, 36], [538, 238, 44], [2241, 787, 52], [2516, 458, 40]] },
  mj5: { src: '/v6/scene/mj5.webp', small: '/v6/scene/mj5-sm.webp', w: 2944, h: 1648,
    screen: { quad: [[1389, 1210], [1551, 1212], [1551, 1324], [1386, 1324]] }, ink: 'light' },
};
export const DEFAULT = 'mj4';   // Yuvaraj's pick, 2026-11-28
const asked = new URLSearchParams(location.search).get('scene');
export const SCENE = SCENES[asked] || SCENES[DEFAULT];
