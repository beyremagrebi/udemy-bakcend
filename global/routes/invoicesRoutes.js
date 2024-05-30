const router = require('express').Router();

const verifyToken = require("../../middlewares/guardAuth.js");
const createFacture = require('../controllers/invoices/createFacture');
const createDevis = require('../controllers/invoices/createDevis');
const { getFactureById, getFacturesByEnterpriseId } = require('../controllers/invoices/getFacture');
const { getDevisById, getDevisByEnterpriseId } = require('../controllers/invoices/getDevis');
const { preInscToInsc } = require('../controllers/invoices/preInscToInsc.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture?type=<facture|insc|pre-insc>
router.post('/create-facture', verifyToken, createFacture);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
router.get('/get-facture-by-id/:id', verifyToken, getFactureById);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
router.get('/get-facture-by-enterprise-id/:id', verifyToken, getFacturesByEnterpriseId);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/pre-inscription-to-inscription/:id
router.post('/pre-inscription-to-inscription/:id', verifyToken, preInscToInsc);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-devis
router.post('/create-devis', verifyToken, createDevis);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-devis-by-id/:id?resType=<pdf|json>
router.get('/get-devis-by-id/:id', verifyToken, getDevisById);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-devis-by-enterprise-id/:id
router.get('/get-devis-by-enterprise-id/:id', verifyToken, getDevisByEnterpriseId);


module.exports = router;