/** 플레이어 크기의 기준은 영상 폭이다. 목록을 접어도 영상은 그대로이고 창 폭만 바뀐다 */
export const PLAYER_VIDEO_WIDTH_KEY = 'playerVideoWidth';
export const DEFAULT_VIDEO_WIDTH = 600;
// 이보다 좁으면 조작부와 목록 제목이 두 줄로 꺾인다
const MIN_VIDEO_WIDTH = 400;
const RAIL_WIDTH = 60;

const AVAILABLE = 'max(360px, var(--radix-popover-content-available-width))';
// 영상 아래 조작부와 창 위아래 여백을 뺀 높이에 16:9 로 들어가는 폭
const FITS_HEIGHT = '(100vh - 150px) * 16 / 9';

/** 영상·목록·창의 폭. 목록은 영상의 절반(170~300px)이고, 목록까지 화면에 들어가는 만큼만 커진다 */
export const playerSizeStyle = (videoWidth: number, isListOpen: boolean) => ({
  '--player-video': `min(${videoWidth}px, max(${AVAILABLE} / 1.5, ${AVAILABLE} - 300px), ${AVAILABLE} - 170px, max(${MIN_VIDEO_WIDTH}px, ${FITS_HEIGHT}))`,
  '--player-list': 'clamp(170px, var(--player-video) / 2, 300px)',
  width: `calc(var(--player-video) + ${isListOpen ? 'var(--player-list)' : `${RAIL_WIDTH}px`})`,
});

/** 창을 이 폭으로 끌었을 때의 영상 폭 */
export function videoWidthFor(windowWidth: number, isListOpen: boolean): number {
  const width = !isListOpen
    ? windowWidth - RAIL_WIDTH
    : windowWidth >= 900
      ? windowWidth - 300
      : Math.min(windowWidth / 1.5, windowWidth - 170);
  return Math.max(MIN_VIDEO_WIDTH, Math.round(width));
}
