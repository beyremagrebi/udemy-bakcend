const express = require("express");
const router = express.Router();
const { addEntrepriseAdmin, addEntreprise } = require('../controllers/entrepriseControllers.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
router.post("/add-entreprise-admin", addEntrepriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise
router.post("/add-entreprise", addEntreprise);




module.exports = router;