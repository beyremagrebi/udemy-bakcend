const express = require('express');
const router = express.Router();
const { countAdmin, countEditor, countInstructor, countStudent } = require("../controllers/KPICompany/countusers");
const verifyToken = require("../middlewares/guardAuth.js");
const {getallGainCompanyAdmin, getALLGainMonthlyCompanyAdmin,getDailyGainsForSpecificMonth, getGainForYearlyCompanyAdmin} = require ("../controllers/KPICompany/Gain.js") ; 
const {getChargeTotalForYear,getChargeTotalForEveryMonthCurrentYear,getDailyChargesForSpecificMonth, ChargeMonthlyCompanyAdmin, ChargeYearlyCompanyAdmin, getChargeForEveryMonthOfYear }= require ("../controllers/KPICompany/charge.js") ;
const { getChiffreAffaireCompanyAdmin,getChiffreAffaireForSpecificMonth ,getChiffreAffaireForYear, getMonthlyChiffreAffaire, calculateMonthlyChiffreAffaire, calculeChiffreAffaireYearly, calculeChiffreAffaireMonthly, getChiffreAffaireYearly} = require ("../controllers/KPICompany/chiffreAffaire.js");
const {LicencePeriode} = require ("../controllers/KPICompany/License.js") ;
const {getFacturesCountCurrentYear,getFacturesCountCurrentMonth} = require ("../controllers/KPICompany/facture.js")
const {getDevisCountCurrentMonth,getDevisCountCurrentYear} = require ("../controllers/KPICompany/devis.js");
const {getUsersFromOwnedFacilities } = require('../controllers/KPICompany/getbyrole.js');
// const {getEspaceStockageRestant} = require ('../controllers/KPICompany/espaceStockage.js')
//Couts
router.get('/countstudents', verifyToken, countStudent);
router.get('/countinstructors', verifyToken, countInstructor);
router.get('/countadmins', verifyToken, countAdmin);
router.get('/counteditors', verifyToken, countEditor);


//Gain

router.get('/get-all-gain-companyAdmin',verifyToken,getallGainCompanyAdmin);
router.get('/get-Permonth-gain-companyAdmin/:month',verifyToken,getDailyGainsForSpecificMonth);
router.get('/get-monthly-gain-companyAdmin',verifyToken,getALLGainMonthlyCompanyAdmin) ;
router.get('/get-each-month-gain-companyAdmin',verifyToken,getGainForYearlyCompanyAdmin) ;
//Charge ;
router.get('/getChargeTotalForYear',verifyToken,ChargeYearlyCompanyAdmin) 
router.get('/getChargeTotalForEveryMonthCurrentYear',verifyToken,ChargeMonthlyCompanyAdmin) ;
router.get('/getChargeForSpecific/:month',verifyToken,getDailyChargesForSpecificMonth) ;
router.get('/get-Charge-forEverymonth',verifyToken,getChargeForEveryMonthOfYear)
//Chiffre Affair e getChiffreAffaireCompanyAdmin
 router.get ('/getChiffreAffaireCompanyAdmin',verifyToken,calculeChiffreAffaireYearly) ;
 router.get ('/getMounthlychiffreAffaire',verifyToken,calculeChiffreAffaireMonthly) ;
 router.get('/chiffreAffaire/specificMonth/:month', verifyToken, getChiffreAffaireForSpecificMonth);
 router.get('/chiffreAffaire/monthly', verifyToken, getChiffreAffaireForYear);
 //License

 router.get('/LicencePeriode',verifyToken,LicencePeriode)


//FACTURE
router.get('/factures/count/year', verifyToken, getFacturesCountCurrentYear);
router.get('/factures/count/month', verifyToken, getFacturesCountCurrentMonth);

//devis 

router.get('/devis/count/year', verifyToken, getDevisCountCurrentYear);
router.get('/devis/count/month', verifyToken, getDevisCountCurrentMonth);

router.get('/getUsersFromOwnedFacilities',verifyToken,getUsersFromOwnedFacilities)
//stockage
// router.get("/get-espace-stockage-restant",verifyToken, getEspaceStockageRestant);

module.exports = router;
