const route = require("express").Router();

const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
} = require("../controllers/resource-management/departement/index");
const verifyToken = require("../middlewares/guardAuth");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department/:enterpriseId",verifyToken, createDepartement);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements/:enterpriseId",verifyToken, getAllDepartments);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:id",verifyToken, getOneDepartement);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-departement/:id
route.patch("/update-departement/:id",verifyToken, updateDepartement);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
route.delete("/delete-departement/:id",verifyToken, deleteDepartement);

module.exports = route;
