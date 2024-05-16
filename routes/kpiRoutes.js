const express = require('express');
const {getEntreprisesCount} = require("../controllers/KPI/nbEntreprise");
const {getnbEntreprisesActiveAndDésactive} = require("../controllers/KPI/nbEntreprisesActiveAndDésactive");


const {getChargeTotalForYear, getCurrentMonthCharge, getChargeTotalForEveryMonthCurrentYear, getChargeForSpecificMonth} = require("../controllers/KPI/charge");


const {getAllGainDeCommercial, getAllGainDeCommercials, getAllGainDeCommercialsMonthly, getGainForSpecificMonth, getAllGainMonthlyForCommercial, getGainForSpecificMonthForCommercial} = require("../controllers/KPI/gain");


const {getChiffreAffaireSuperAdmin , getChiffreAffaireSuperAdminPerMonth , getChiffreAffairePerDayForSpecificMonth} = require("../controllers/KPI/chiffreAffaire");

const {getEspaceStockageRestant} = require("../controllers/KPI/espaceStockage");


const {getFacturesCountCurrentYear , getFacturesCountCurrentMonth} = require("../controllers/KPI/facture");


const {getDevisCountCurrentYear , getDevisCountCurrentMonth} = require("../controllers/KPI/devis");

const { getEntreprisesContacterCountPerCommercial } = require("../controllers/KPI/nbEntreprisesContacterDeCommercial")
const router = express.Router();

router.get("/get-entreprises-count" , getEntreprisesCount );
router.get("/get-entreprises-active-desactive-count" , getnbEntreprisesActiveAndDésactive );


router.get("/get-total-charge-cette-annee", getChargeTotalForYear);

router.get("/get-total-charge-cette-mois", getCurrentMonthCharge);


router.get("/get-total-charge-chaque-mois-cette-annee", getChargeTotalForEveryMonthCurrentYear);
router.get("/get-total-charge-chaque-jour-cette-mois/:month", getChargeForSpecificMonth);

router.get("/get-total-gain/:id", getAllGainDeCommercial);
router.get("/get-total-gain-commercials-per-year", getAllGainDeCommercials);
router.get("/get-total-gain-commercials-per-month", getAllGainDeCommercialsMonthly);
router.get("/get-total-gain-commercials-per-day/:month", getGainForSpecificMonth);

router.get("/get-total-gain-commercial-per-month/:createdBy", getAllGainMonthlyForCommercial);
router.get("/get-total-gain-commercial-per-day/:month/:createdBy", getGainForSpecificMonthForCommercial);


router.get("/get-chiffre-affaires-super-admin", getChiffreAffaireSuperAdmin);
router.get("/get-chiffre-affaires-super-admin-per-month", getChiffreAffaireSuperAdminPerMonth);
router.get("/get-chiffre-affaires-super-admin-per-day/:month", getChiffreAffairePerDayForSpecificMonth);

router.get("/get-espace-stockage-restant", getEspaceStockageRestant);

router.get("/get-facture-current-year-count", getFacturesCountCurrentYear);
router.get("/get-facture-current-month-count", getFacturesCountCurrentMonth);

router.get("/get-devis-current-year-count", getDevisCountCurrentYear);
router.get("/get-devis-current-month-count", getDevisCountCurrentMonth);

router.get("/get-entreprises-contacter-count-de-commercial" , getEntreprisesContacterCountPerCommercial );

module.exports = router;