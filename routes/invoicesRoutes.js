const router = require('express').Router();

const verifyToken = require("../middlewares/guardAuth.js");
const createFacture = require('../controllers/invoices/createFacture');
const { getFactureById, getFacturesByEnterpriseId } = require('../controllers/invoices/getFacture');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture
router.post('/create-facture', verifyToken, createFacture);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-id/:id
router.get('/get-facture-by-id/:id', verifyToken, getFactureById);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-facture-by-enterprise-id/:id
router.get('/get-facture-by-enterprise-id/:id', verifyToken, getFacturesByEnterpriseId);


module.exports = router;