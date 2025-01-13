function parseDate(dateString) {
  const isoFormat = /^(\d{4})[-/](\d{2})[-/](\d{2})$/;
  const match = dateString.match(isoFormat);
  if (match) {
    const isoDate = `${match[1]}-${match[2]}-${match[3]}T00:00:00.000Z`;
    return new Date(isoDate);
  }


  const europeanFormat = /^(\d{2})[-/](\d{2})[-/](\d{4})$/;
  const matchEuro = dateString.match(europeanFormat);
  if (matchEuro) {
    const isoDate = `${matchEuro[3]}-${matchEuro[2]}-${matchEuro[1]}T00:00:00.000Z`;
    return new Date(isoDate); 
  }


  return null;
}

module.exports = parseDate;
