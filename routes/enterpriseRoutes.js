const express = require("express");
const router = express.Router();
const { addEnterpriseAdmin, addEnterprise, getAllEnterprises, getEnterpriseById, updateEnterpriseById } = require('../controllers/enterpriseControllers.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
router.post("/add-entreprise-admin", addEnterpriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise
router.post("/add-entreprise", addEnterprise);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
router.get("/get-enterprises", getAllEnterprises);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
router.get("/get-enterprise/:id", getEnterpriseById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
router.patch('/update-enterprise/:id', updateEnterpriseById);





module.exports = router;