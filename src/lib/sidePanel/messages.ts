// 한 메시지로 여닫으면 패널이 닫힌 뒤에 background 가 다시 열 수 있어 나눈다
/** 핸들 → background: 패널 열기 */
export const OPEN_SIDE_PANEL = 'openSidePanel';
/** 핸들 → 패널: 스스로 닫기 */
export const CLOSE_SIDE_PANEL = 'closeSidePanel';
/** content script·패널 → background: API 지원 여부와 이 창의 패널이 열려 있는지 */
export const GET_SIDE_PANEL_STATE = 'getSidePanelState';
/** background → LMS 탭: 패널이 열리거나 닫힘 */
export const SIDE_PANEL_STATE = 'sidePanelState';
/** 패널이 열려 있는 동안 붙잡는 port 이름. 뒤에 창 id 를 붙인다 */
export const SIDE_PANEL_PORT_PREFIX = 'dotbugi-sidepanel:';

export interface SidePanelState {
  supported: boolean;
  open: boolean;
}
