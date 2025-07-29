const rm = new (require("../../utils/RouteManager"))()

const { getEntreprisesCount } = require("../controllers/KPI/nbEntreprise")
const { getnbEntreprisesActiveAndDésactive } = require("../controllers/KPI/nbEntreprisesActiveAndDésactive")

const {
  getChargeTotalForYear,
  getCurrentMonthCharge,
  getChargeTotalForEveryMonthCurrentYear,
  getChargeForSpecificMonth,
} = require("../controllers/KPI/charge")
const {
  getAllGainDeCommercial,
  getAllGainDeCommercials,
  getAllGainDeCommercialsMonthly,
  getGainForSpecificMonth,
  getAllGainMonthlyForCommercial,
  getGainForSpecificMonthForCommercial,
} = require("../controllers/KPI/gain")
const {
  getChiffreAffaireSuperAdmin,
  getChiffreAffaireSuperAdminPerMonth,
  getChiffreAffairePerDayForSpecificMonth,
} = require("../controllers/KPI/chiffreAffaire")
const { getEspaceStockageRestant, getEspaceStockageRestantByEnterprise } = require("../controllers/KPI/espaceStockage")
const { getFacturesCountCurrentYear, getFacturesCountCurrentMonth } = require("../controllers/KPI/facture")
const { getDevisCountCurrentYear, getDevisCountCurrentMonth } = require("../controllers/KPI/devis")
const { getEntreprisesContacterCountPerCommercial } = require("../controllers/KPI/nbEntreprisesContacterDeCommercial")

rm.get("/get-entreprises-count", getEntreprisesCount)
rm.get("/get-entreprises-active-desactive-count", getnbEntreprisesActiveAndDésactive)


rm.get("/get-total-charge-cette-annee", getChargeTotalForYear)

rm.get("/get-total-charge-cette-mois", getCurrentMonthCharge)

rm.get("/get-total-charge-chaque-mois-cette-annee", getChargeTotalForEveryMonthCurrentYear)
rm.get("/get-total-charge-chaque-jour-cette-mois/:month", getChargeForSpecificMonth)

rm.get("/get-total-gain/:id", getAllGainDeCommercial)
rm.get("/get-total-gain-commercials-per-year", getAllGainDeCommercials)
rm.get("/get-total-gain-commercials-per-month", getAllGainDeCommercialsMonthly)
rm.get("/get-total-gain-commercials-per-day/:month", getGainForSpecificMonth)

rm.get("/get-total-gain-commercial-per-month/:createdBy", getAllGainMonthlyForCommercial)
rm.get("/get-total-gain-commercial-per-day/:month/:createdBy", getGainForSpecificMonthForCommercial)


rm.get("/get-chiffre-affaires-super-admin", getChiffreAffaireSuperAdmin)
rm.get("/get-chiffre-affaires-super-admin-per-month", getChiffreAffaireSuperAdminPerMonth)
rm.get("/get-chiffre-affaires-super-admin-per-day/:month", getChiffreAffairePerDayForSpecificMonth)

rm.get("/get-espace-stockage-restant", getEspaceStockageRestant)
rm.get("/storage/:enterpriseId", getEspaceStockageRestantByEnterprise)

rm.get("/get-facture-current-year-count", getFacturesCountCurrentYear)
rm.get("/get-facture-current-month-count", getFacturesCountCurrentMonth)

rm.get("/get-devis-current-year-count", getDevisCountCurrentYear)
rm.get("/get-devis-current-month-count", getDevisCountCurrentMonth)

rm.get("/get-entreprises-contacter-count-de-commercial", getEntreprisesContacterCountPerCommercial)

module.exports = rm