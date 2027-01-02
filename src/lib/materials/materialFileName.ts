import { toSafeFileName } from '@/lib/vodDownload/fileName';

/** Moodle 은 UTF-8 바이트를 그대로 보내기도 하는데 fetch 는 헤더를 latin1 로 읽어 준다 */
function decodeLatin1AsUtf8(value: string): string {
  const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
  // latin1 범위를 넘는 글자가 있으면 이미 제대로 읽힌 값이다
  if ([...value].some((char) => char.charCodeAt(0) > 0xff)) return value;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return value;
  }
}

function decodeUri(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function nameFromDisposition(header: string): string | null {
  const extended = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  const decoded = extended ? decodeUri(extended.trim()) : null;
  if (decoded) return decoded;
  const plain = header.match(/filename\s*=\s*(?:"((?:\\.|[^"\\])*)"|([^;]+))/i);
  const value = plain?.[1]?.replace(/\\(.)/g, '$1') ?? plain?.[2]?.trim();
  return value ? decodeLatin1AsUtf8(value) : null;
}

/** pluginfile 주소의 마지막 부분만 파일 이름이다 (view.php 같은 스크립트 이름은 쓰지 않는다) */
function nameFromUrl(url: string): string | null {
  const { pathname } = new URL(url);
  if (!pathname.includes('/pluginfile.php/')) return null;
  const segment = pathname.slice(pathname.lastIndexOf('/') + 1);
  return segment ? (decodeUri(segment) ?? segment) : null;
}

export function toMaterialFileName(response: Response, title: string): string {
  const disposition = response.headers.get('content-disposition');
  return toSafeFileName((disposition && nameFromDisposition(disposition)) || nameFromUrl(response.url) || title);
}
