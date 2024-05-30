const route = require("express").Router();

const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
  checkDepartementReferences,
  deleteDepartementReferences,
  getAllDepartementsWithPagination,
  updateDepartementDomaine
} = require("../controllers/resource-management/departement/index");
const verifyToken = require("../../middlewares/guardAuth");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department",verifyToken, createDepartement);//updated

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements/:facilityId", getAllDepartments);

// -------------------------------------------------------------------------------------------------------------------------
route.get("/all-departements-pagination/:facilityId",getAllDepartementsWithPagination);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:code", getOneDepartement);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-departement/:id
route.patch("/update-departement/:code", updateDepartement);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
route.delete("/delete-departement/:code", deleteDepartement);

// -----------------------------------------------------------------------------------------------------------------------------------POST /api/check-departement-references/:id
route.post("/check-departement-references/:code",checkDepartementReferences);

// -----------------------------------------------------------------------------------------------------------------------------------PATCH /api/delete-departement-references/:id
route.patch("/delete-departement-references/:code",deleteDepartementReferences);

route.patch("/update-departement-domaine/:code",updateDepartementDomaine)

module.exports = route;
