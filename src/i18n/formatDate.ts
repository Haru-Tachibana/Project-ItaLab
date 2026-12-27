const FORMAT: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export function formatDate(timestamp: number, languageId: string): string {
  return new Intl.DateTimeFormat(languageId, FORMAT).format(timestamp);
}
