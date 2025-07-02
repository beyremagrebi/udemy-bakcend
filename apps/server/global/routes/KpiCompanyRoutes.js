const rm = new (require("../../utils/RouteManager.js"))()
const { countAdmin, countEditor, countInstructor, countStudent, countAllUsersByRole } = require("../controllers/KPICompany/countusers.js")

const {
  getallGainCompanyAdmin,
  getALLGainMonthlyCompanyAdmin,
  getDailyGainsForSpecificMonth,
  getGainForYearlyCompanyAdmin,
  getAllGainsCompanyAdmin,
} = require("../controllers/KPICompany/Gain.js")
const {
  getDailyChargesForSpecificMonth,
  ChargeMonthlyCompanyAdmin,
  ChargeYearlyCompanyAdmin,
  getChargeForEveryMonthOfYear,
} = require("../controllers/KPICompany/charge.js")
const {
  getChiffreAffaireForSpecificMonth,
  getChiffreAffaireForYear,
  calculeChiffreAffaireYearly,
  calculeChiffreAffaireMonthly,
} = require("../controllers/KPICompany/chiffreAffaire.js")
const { LicencePeriode } = require("../controllers/KPICompany/License.js")
const { getFacturesCountCurrentYear, getFacturesCountCurrentMonth } = require("../controllers/KPICompany/facture.js")
const { getDevisCountCurrentMonth, getDevisCountCurrentYear } = require("../controllers/KPICompany/devis.js")
const { getUsersFromOwnedFacilities } = require("../controllers/KPICompany/getbyrole.js")
// const {getEspaceStockageRestant} = require ('../controllers/KPICompany/espaceStockage.js')

//Couts
rm.get("/countstudents", countStudent)
rm.get("/countinstructors", countInstructor)
rm.get("/countadmins", countAdmin)
rm.get("/counteditors", countEditor)
rm.get("/count-all-users", countAllUsersByRole);

//Gain
rm.get("/get-all-gain-companyAdmin", getallGainCompanyAdmin)
rm.get("/get-Permonth-gain-companyAdmin/:month", getDailyGainsForSpecificMonth)
rm.get("/get-monthly-gain-companyAdmin", getALLGainMonthlyCompanyAdmin)
rm.get("/get-each-month-gain-companyAdmin", getGainForYearlyCompanyAdmin)
rm.get("/all-gains", getAllGainsCompanyAdmin);

//Charge ;
rm.get("/getChargeTotalForYear", ChargeYearlyCompanyAdmin)
rm.get("/getChargeTotalForEveryMonthCurrentYear", ChargeMonthlyCompanyAdmin)
rm.get("/getChargeForSpecific/:month", getDailyChargesForSpecificMonth)
rm.get("/get-Charge-forEverymonth", getChargeForEveryMonthOfYear)

//Chiffre Affair e getChiffreAffaireCompanyAdmin
rm.get("/getChiffreAffaireCompanyAdmin", calculeChiffreAffaireYearly)
rm.get("/getMounthlychiffreAffaire", calculeChiffreAffaireMonthly)
rm.get("/chiffreAffaire/specificMonth/:month", getChiffreAffaireForSpecificMonth)
rm.get("/chiffreAffaire/monthly", getChiffreAffaireForYear)

//License
rm.get("/LicencePeriode", LicencePeriode)

//FACTURE
rm.get("/factures/count/year", getFacturesCountCurrentYear)
rm.get("/factures/count/month", getFacturesCountCurrentMonth)

//devis 

rm.get("/devis/count/year", getDevisCountCurrentYear)
rm.get("/devis/count/month", getDevisCountCurrentMonth)

rm.get("/getUsersFromOwnedFacilities", getUsersFromOwnedFacilities)

module.exports = rm
