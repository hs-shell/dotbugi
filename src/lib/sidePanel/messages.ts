/** 핸들 → background·패널. background 는 열고, 이미 열린 패널은 스스로 닫는다 */
export const TOGGLE_SIDE_PANEL = 'toggleSidePanel';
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
