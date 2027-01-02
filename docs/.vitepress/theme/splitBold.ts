/** `**굵게**` 표시가 있는 메시지를 조각으로 나눈다 */
export const splitBold = (message: string) =>
  message
    .split('**')
    .map((text, index) => ({ text, bold: index % 2 === 1 }))
    .filter((part) => part.text);
