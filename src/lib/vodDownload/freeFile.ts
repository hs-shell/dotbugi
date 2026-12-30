/**
 * 폴더에 없는 이름(`x.mp4`, `x (1).mp4` …)으로 새 파일을 만든다.
 * downloadVod 는 실패·취소하면 받은 파일을 지우므로, 이미 있는 파일은 절대 넘기면 안 된다.
 */
export async function createFreeFile(dir: FileSystemDirectoryHandle, fileName: string): Promise<FileSystemFileHandle> {
  // 확장자 없는 이름은 번호를 맨 뒤에 붙인다
  const dot = fileName.lastIndexOf('.') > 0 ? fileName.lastIndexOf('.') : fileName.length;
  const [stem, extension] = [fileName.slice(0, dot), fileName.slice(dot)];
  for (let n = 0; ; n++) {
    const name = n === 0 ? fileName : `${stem} (${n})${extension}`;
    try {
      // create 없이 열어 본다 — 열리면 이미 있는 파일
      await dir.getFileHandle(name);
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      if (error.name === 'NotFoundError') return dir.getFileHandle(name, { create: true });
      // 같은 이름의 폴더가 있는 경우만 다음 번호로 넘어가고, 그 밖의 오류는 빈 이름인지 알 수 없어 실패로 둔다
      if (error.name !== 'TypeMismatchError') throw error;
    }
  }
}
