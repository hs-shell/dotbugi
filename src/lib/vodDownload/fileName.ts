const FORBIDDEN_CHARS = /[\\/:*?"<>|\p{Cc}]/gu;
const MAX_PART_LENGTH = 80;
const FALLBACK_NAME = 'vod';
const FALLBACK_FILE_NAME = 'file';

function cleanPart(part: string): string {
  return (
    part
      .replace(FORBIDDEN_CHARS, '_')
      .replace(/\s+/g, ' ')
      .trim()
      // Windows 는 끝의 점을 지워 확장자가 어긋날 수 있다
      .replace(/^\.+|\.+$/g, '')
      .slice(0, MAX_PART_LENGTH)
  );
}

/** `<과목>-<주차>-<강의명>.mp4` — OS 가 거부하는 문자를 바꾸고 부분마다 길이를 자른다 */
export function toVodFileName(parts: string[]): string {
  const cleaned = parts.map(cleanPart).filter(Boolean);
  return `${cleaned.join('-') || FALLBACK_NAME}.mp4`;
}

/** 받은 파일의 이름을 같은 규칙으로 정리한다. 길이를 잘라도 확장자는 남긴다 */
export function toSafeFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  const extension = dot > 0 ? cleanPart(name.slice(dot + 1)) : '';
  const stem = cleanPart(extension ? name.slice(0, dot) : name) || FALLBACK_FILE_NAME;
  return extension ? `${stem}.${extension}` : stem;
}
