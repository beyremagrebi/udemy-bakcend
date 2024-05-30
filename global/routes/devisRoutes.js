const express = require("express");
const router = express.Router();
const { createDevis, getAllDevis, getUserDevis } = require('../controllers/devisController.js');
const { upload } = require("../../utils/multer.js");
const verifyToken = require("../../middlewares/guardAuth.js");




//------------------------------------------------------------------------------------------------------------------------------------------POST /api/devis/create-devis
router.post('/devis/create-devis', verifyToken, upload.single("file"), createDevis);

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-all-devis
router.get('/devis/get-all-devis', verifyToken, getAllDevis);

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-user-devis/:id
router.get('/devis/get-user-devis/:id', verifyToken, getUserDevis);

module.exports = router;