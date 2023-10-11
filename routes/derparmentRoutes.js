const route = require("express").Router();

const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
  checkDepartementReferences,
  deleteDepartementReferences
} = require("../controllers/resource-management/departement/index");
const verifyToken = require("../middlewares/guardAuth");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department",verifyToken, createDepartement);//updated

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements/:facilityId",verifyToken, getAllDepartments);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:id",verifyToken, getOneDepartement);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-departement/:id
route.patch("/update-departement/:id",verifyToken, updateDepartement);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
route.delete("/delete-departement/:id",verifyToken, deleteDepartement);

// -----------------------------------------------------------------------------------------------------------------------------------POST /api/check-departement-references/:id
route.post("/check-departement-references/:id",checkDepartementReferences);

// -----------------------------------------------------------------------------------------------------------------------------------PATCH /api/delete-departement-references/:id
route.patch("/delete-departement-references/:id",deleteDepartementReferences);

module.exports = route;
