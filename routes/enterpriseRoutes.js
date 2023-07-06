const express = require("express");
const router = express.Router();

const { addEnterprises, addEnterprisesWithCompanyAdmin, getAllEnterprises, getEnterpriseById, updateEnterpriseById, deleteEnterpriseById, addPostInEnterprise, addEnterprise } = require('../controllers/enterpriseControllers.js');
const { upload } = require("../utils/multer.js");
const verifyToken = require("../middlewares/guardAuth.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
// router.post("/add-entreprises", verifyToken,upload.single("logoUrl"), addEnterprises);
router.post("/add-enterprise",
verifyToken,
upload.fields([{ name: 'company.logo', maxCount: 1 }, { name: "company.files", maxCount: 15}, { name: "companyAdmin.image", maxCount: 1}, { name: 'companyAdmin.files', maxCount: 15 }]),
addEnterprise);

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
router.patch(
  "/update-enterprise/:id",
  verifyToken,
  upload.fields([{ name: "company.logo", maxCount: 1 }, { name: "company.files", maxCount: 15 }]),
  updateEnterpriseById
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
router.delete("/delete-enterprise/:id", verifyToken, deleteEnterpriseById);

//------------------------------------------------MICROSERVICES--COMMUNICATIONS--ENDPOINTS------------------------------------------------
// router.patch("/add-post-enterprise/:enterpriseId", addPostInEnterprise);


module.exports = router;