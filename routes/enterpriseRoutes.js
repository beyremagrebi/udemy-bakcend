const express = require("express");
const router = express.Router();
const { addEnterprises, getAllEnterprises, getEnterpriseById, updateEnterpriseById, deleteEnterpriseById } = require('../controllers/enterpriseControllers.js');
const { upload } = require("../utils/multer.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
// router.post("/add-entreprise-admin", addEnterpriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
router.post("/add-entreprises", addEnterprises);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
router.get("/get-enterprises", getAllEnterprises);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
router.get("/get-enterprise/:id", getEnterpriseById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
router.patch('/update-enterprise/:id', upload.single("logoUrl"), updateEnterpriseById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
router.delete('/delete-enterprise/:id', deleteEnterpriseById);




module.exports = router;