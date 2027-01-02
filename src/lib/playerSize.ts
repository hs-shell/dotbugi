export interface PlayerSize {
  width: number;
  height: number;
}

export const PLAYER_SIZE_KEY = 'playerSize';
// 목록을 펴면 600px, 접으면 720px 폭의 영상이 들어간다
export const DEFAULT_PLAYER_SIZE: PlayerSize = { width: 900, height: 520 };
// 이보다 작으면 조작부와 목록 제목이 두 줄로 꺾인다
const MIN: PlayerSize = { width: 600, height: 344 };

export const clampPlayerSize = ({ width, height }: PlayerSize): PlayerSize => ({
  width: Math.max(MIN.width, Math.round(width)),
  height: Math.max(MIN.height, Math.round(height)),
});

/** 창 크기는 목록을 펴고 접어도 그대로다. 화면이 더 작으면 화면에 맞춘다 */
export const playerSizeStyle = ({ width, height }: PlayerSize) => ({
  width: `min(${width}px, max(360px, var(--radix-popover-content-available-width)))`,
  height: `min(${height}px, 100vh - 16px)`,
});
