const express = require("express");
const router = express.Router();
const { addEnterprises, addEnterprisesWithCompanyAdmin, getAllEnterprises, getEnterpriseById, updateEnterpriseById, deleteEnterpriseById } = require('../controllers/enterpriseControllers.js');
const fileUpload = require("../middlewares/file-upload.js");
const verifyToken = require("../middlewares/guardAuth.js");
const { upload } = require("../utils/multer.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
router.post("/add-entreprises", verifyToken, addEnterprises);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-enterprise-with-company-admin
router.post(
  "/add-enterprise-with-company-admin",
  verifyToken,
  addEnterprisesWithCompanyAdmin
);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
router.get("/get-enterprises", verifyToken, getAllEnterprises);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
router.get("/get-enterprise/:id", getEnterpriseById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
router.patch('/update-enterprise/:id', verifyToken, upload.single("logoUrl"), updateEnterpriseById);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
router.delete("/delete-enterprise/:id", verifyToken, deleteEnterpriseById);

module.exports = router;
