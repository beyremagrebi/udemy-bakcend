const express = require("express");
const router = express.Router();
const { addEnterpriseAdmin, addEnterprise } = require('../controllers/enterpriseControllers.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
router.post("/add-entreprise-admin", addEnterpriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise
router.post("/add-entreprise", addEnterprise);




module.exports = router;