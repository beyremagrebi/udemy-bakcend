const router = require('express').Router();

const verifyToken = require("../middlewares/guardAuth.js");
const createFacture = require('../controllers/invoices/createFacture');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-facture
router.post('/create-facture', verifyToken, createFacture);


module.exports = router;