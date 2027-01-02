// 돋부기가 만든 일정에만 붙는 private 확장 속성. 삭제할 일정을 제목이 아니라 이것으로 찾는다
const MARKER_KEY = 'dotbugi';
const MARKER_VALUE = '1';
const ID_KEY = 'dotbugiId';

export const MARKER_QUERY = `${MARKER_KEY}=${MARKER_VALUE}`;

export interface ExtendedProperties {
  private?: Record<string, string>;
}

/** 새 일정의 id 와 마커. id 는 구글이 받는 문자(a-v, 0-9)만 쓴다 */
export function createMarkedIdentity() {
  const id = crypto.randomUUID().replaceAll('-', '');
  return { id, extendedProperties: { private: { [MARKER_KEY]: MARKER_VALUE, [ID_KEY]: id } } };
}

/** 사용자가 일정을 복제하면 확장 속성까지 복사될 수 있어, 마커에 적힌 id 가 그 일정의 id 일 때만 돋부기 것으로 본다 */
export function hasDotbugiMarker(event: { id: string; extendedProperties?: ExtendedProperties }): boolean {
  const props = event.extendedProperties?.private;
  return props?.[MARKER_KEY] === MARKER_VALUE && props[ID_KEY] === event.id;
}
