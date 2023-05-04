const express = require("express");
const router = express.Router();
const { addEntreprise } = require('../controllers/entrepriseControllers.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise
router.post("/add-entreprise-admin", addEntreprise);


module.exports = router;