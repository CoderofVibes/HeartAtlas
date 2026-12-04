const paths = {
  heart: "M12 21c-2-2-8-5.2-8-10a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 4.8-6 8-8 10Z",
  atlas: "M10 3v4l-2 2M14 2v4l2 2M18 4l-2 4M8 7 6 5M8 8c-3 0-5 3-4 6 1 3 6 7 10 8 2-1 5-5 5-9 0-3-2-5-5-5l-2 2M12 6v4l-3 4m3-4 3 2 1 5m-7-3-1 3",
  explore: "m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M20 14a8.5 8.5 0 0 1-10-11A9 9 0 1 0 20 14Z",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.2",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 5 6 6",
  down: "m6 9 6 6 6-6", right: "m9 5 7 7-7 7", arrow: "M4 12h15m-6-6 6 6-6 6",
  eye: "M2 12c2.5-4 5.5-6 10-6s7.5 2 10 6c-2.5 4-5.5 6-10 6s-7.5-2-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  eyeOff: "m3 3 18 18M4 8l-2 4c3 4 6 6 10 6l4-1m-7-11 3-.2c4 0 7 2.2 10 6.2l-2 3",
  x: "m6 6 12 12M6 18 18 6", list: "M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1",
  layers: "m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5m-18 5 9 5 9-5",
  cut: "m3 15 12-12 6 6L9 21Zm4-4 6 6m-2-10 6 6",
  label: "M3 4h9l9 9-8 8-10-10V4Zm4 4h.1",
  reset: "M4 5v6h6M4.5 10a8 8 0 1 1 .5 6",
  reassemble: "m2 3 5 5m-4 0h4V4m15-1-5 5m4 0h-4V4M8 12l4-2 4 2v6l-4 2-4-2v-6Zm0 0 4 2 4-2m-4 2v6",
  quality: "M4 18v-4h3v4Zm6 0V9h3v9Zm6 0V4h3v14Z",
  check: "m4 12 5 5L20 6", flip: "M3 7h15l-4-4m7 14H6l4 4M12 7v10",
  cursor: "m5 3 14 10-7 1-3 7-4-18Z", orbit: "M20 8c4 5-2 9-8 9S1 13 3 10c2-4 10-6 16-3m-3-3 4 3-4 2",
  book: "M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2V4Zm9 2v14",
  focus: "M3 9V4h5m8 0h5v5m0 7v5h-5m-8 0H3v-5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
