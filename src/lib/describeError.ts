/** 순환하는 cause 로 끝없이 내려가지 않게 */
const MAX_CAUSE_DEPTH = 5;

/** 실패 원인은 cause 안쪽(HTTP 상태, 로그인 만료)에 있으므로 끝까지 적는다 */
export function describeError(error: unknown, depth = 0): string {
  if (!(error instanceof Error)) return String(error);
  const name = error.name === 'Error' ? '' : `${error.name}: `;
  const cause = error.cause && depth < MAX_CAUSE_DEPTH ? ` (cause: ${describeError(error.cause, depth + 1)})` : '';
  return `${name}${error.message}${cause}`;
}
