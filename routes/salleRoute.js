const { createSalle, getAllSalles, getOneSalle, updateSalle, deleteClasseFromSalle, deleteSalle } = require("../controllers/salleController");

const route = require("express").Router();

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
route.post("/create-salle", createSalle);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-sales
route.get("/get-sales", getAllSalles);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-salle/:id
route.get("/get-salle/:id", getOneSalle);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-salle/:id
route.patch("/update-salle/:id", updateSalle);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe-from-salle/:salleId/:classeId
route.delete("/delete-classe-from-salle/:salleId/:classeId", deleteClasseFromSalle);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /departements/:departementId/salles/:id
route.delete("/departements/:departementId/salles/:id", deleteSalle);

module.exports = route;