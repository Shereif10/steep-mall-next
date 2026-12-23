/* Where things sit in the pictures (0..1 from the left and the top). Their words are in content.ts, in the same order. */

/* the points on the building; ps: the side its name goes on a small screen, tx/ty: its place in the tall picture */
export const POINTS = [
  { x: 0.195, y: 0.62, img: "pt-shops", ps: "R" },
  { x: 0.297, y: 0.413, img: "pt-frame", ps: "L" },
  { x: 0.42, y: 0.67, img: "pt-atrium", ps: "R" },
  { x: 0.539, y: 0.306, img: "pt-office", ps: "L" },
  { x: 0.553, y: 0.45, img: "pt-clinics", ps: "L" },
  { x: 0.627, y: 0.544, img: "pt-fnb", ps: "L" },
  { x: 0.789, y: 0.455, tx: 0.45, ty: 0.2, img: "pt-city", ps: "L" },
];

/* the places on the map; the first is the mall */
export const PLACES = [
  { x: 0.4273, y: 0.3456, home: 1 },
  { x: 0.478, y: 0.7 },
  { x: 0.203, y: 0.571 },
  { x: 0.862, y: 0.828 },
];
