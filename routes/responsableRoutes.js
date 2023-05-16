const route = require("express").Router();
const {
  createResponsable,
  deleteResponsable,
  getAllResponsable,
  getOneResponsable,
  updateResponsable,
} = require("../controllers/responsableController");

route.post("/create-responsable", createResponsable);
route.get("/get-all-responsable", getAllResponsable);
route.get("/get-responsable/:id", getOneResponsable);
route.patch("/update-responsable/:id", updateResponsable);
route.delete("/delete-responsable/:id", deleteResponsable);

module.exports = route;
