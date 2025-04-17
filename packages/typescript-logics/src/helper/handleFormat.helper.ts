function parseDate(dateString: string): Date | null {
  // ISO DateTime Format (e.g., 2023-12-31T15:30:00)
  const isoDateTimeFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d{3}Z)?$/;
  if (isoDateTimeFormat.test(dateString)) {
    return new Date(dateString);
  }

  // ISO Date Format (e.g., 2023-12-31)
  const isoDateFormat = /^(\d{4})[-/](\d{2})[-/](\d{2})$/;
  const matchISO = dateString.match(isoDateFormat);
  if (matchISO) {
    const isoDate = `${matchISO[1]}-${matchISO[2]}-${matchISO[3]}T00:00:00.000Z`;
    return new Date(isoDate);
  }

  // European Format (e.g., 31-12-2023 or 31/12/2023)
  const europeanFormat = /^(\d{2})[-/](\d{2})[-/](\d{4})$/;
  const matchEuro = dateString.match(europeanFormat);
  if (matchEuro) {
    const isoDate = `${matchEuro[3]}-${matchEuro[2]}-${matchEuro[1]}T00:00:00.000Z`;
    return new Date(isoDate);
  }

  // European DateTime Format (e.g., 31-12-2023 15:30 or 31/12/2023 15:30)
  const europeanDateTimeFormat = /^(\d{2})[-/](\d{2})[-/](\d{4}) (\d{2}):(\d{2})(?::(\d{2}))?$/;
  const matchEuroDateTime = dateString.match(europeanDateTimeFormat);
  if (matchEuroDateTime) {
    const isoDate = `${matchEuroDateTime[3]}-${matchEuroDateTime[2]}-${matchEuroDateTime[1]}T${matchEuroDateTime[4]}:${matchEuroDateTime[5]}:${matchEuroDateTime[6] || '00'}.000Z`;
    return new Date(isoDate);
  }

  return null;
}

export default parseDate;
