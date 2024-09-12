const rm = new (require("../../utils/RouteManager"))()
const {
  addEnterprise,
  getAllEnterprises,
  getEnterpriseById,
  updateEnterpriseById,
  deleteEnterpriseById,
} = require("../controllers/enterprise")
const { upload } = require("../../middlewares/multer.js")


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise
rm.post("/add-enterprise",
  upload.fields([{ name: "company.logo", maxCount: 1 }, { name: "facility.logo", maxCount: 15 }, {
    name: "company.files",
    maxCount: 15,
  }, { name: "companyAdmin.image", maxCount: 1 }, { name: "companyAdmin.files", maxCount: 15 }]),
  addEnterprise)

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-enterprise-with-company-admin
// rm.post("/add-enterprise-with-company-admin", addEnterprisesWithCompanyAdmin);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
rm.get("/get-enterprises", getAllEnterprises)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
rm.get("/get-enterprise/:id", getEnterpriseById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
rm.patch(
  "/update-enterprise/:id",
  upload.fields([{ name: "company.logo", maxCount: 1 }, { name: "company.files", maxCount: 15 }, { name: "facility.logo", maxCount: 15 }]),
  updateEnterpriseById,
)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
rm.delete("/delete-enterprise/:id", deleteEnterpriseById)

//------------------------------------------------MICROSERVICES--COMMUNICATIONS--ENDPOINTS------------------------------------------------
// rm.patch("/add-post-enterprise/:enterpriseId", addPostInEnterprise);


module.exports = rm
