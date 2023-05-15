const {
  createSalle,
  deleteSalle,
  getAllSalles,
  getOneSalle,
  updateSalle,
} = require("../controllers/salleController");

const route = require("express").Router();

route.post("/create-salle", createSalle);
route.get("/get-sales", getAllSalles);
route.get("/get-salle/:id", getOneSalle);
route.patch("/update-salle/:id", updateSalle);
route.delete("/departements/:departementId/salles/:id", deleteSalle);

module.exports = route;
