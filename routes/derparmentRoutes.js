const route = require("express").Router();

const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
} = require("../controllers/departementController");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department/:enterpriseId", createDepartement);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements", getAllDepartments);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:id", getOneDepartement);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-departement/:id
route.patch("/update-departement/:id", updateDepartement);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
route.delete("/delete-departement/:id", deleteDepartement);

module.exports = route;
