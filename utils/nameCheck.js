function comparerSansEspacesEtCases(chaine1, chaine2) {
  // Supprimer les espaces et convertir en minuscules pour les deux chaînes
  var chaine1Modifiee = chaine1.replace(/\s/g, '').toLowerCase();
  // var chaine2Modifiee = chaine2.replace(/\s/g, '').toLowerCase();
  for (const ch of chaine2) {
    if (ch !== undefined && ch.replace(/\s/g, '').toLowerCase() === chaine1Modifiee) {
      return true;
    }
  }
  return false;
}

module.exports = { comparerSansEspacesEtCases }
