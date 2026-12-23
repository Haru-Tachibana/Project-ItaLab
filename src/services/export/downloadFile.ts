/** Characters that Windows, macOS or Android do not accept in a file name. */
const FORBIDDEN_CHARACTERS = /[\\/:*?"<>|\p{Cc}]/gu;
/** Long enough for slow browsers to start reading the file. */
const RELEASE_DELAY_MS = 60_000;

export function safeFileName(name: string, extension: string): string {
  const cleaned = name.replace(FORBIDDEN_CHARACTERS, "-").replace(/^\.+/, "").trim();
  return `${cleaned || "Italab"}${extension}`;
}

/** Hands a file to the browser's own download. */
export function downloadFile(file: Blob, fileName: string): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), RELEASE_DELAY_MS);
}
