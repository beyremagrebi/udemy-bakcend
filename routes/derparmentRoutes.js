const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
} = require("../controllers/departementController");

const route = require("express").Router();

route.post("/add-department", createDepartement);
route.get("/all-departements", getAllDepartments);
route.get("/get-departement/:id", getOneDepartement);
route.patch("/update-departement/:id", updateDepartement);
route.delete("/delete-departement/:id", deleteDepartement);

module.exports = route;
