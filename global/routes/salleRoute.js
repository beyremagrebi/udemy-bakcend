const {
  createSalle,
  getAllSallesByDepartement,
  getOneSalle,
  updateSalle,
  deleteClasseFromSalle,
  deleteSalle,
  deleteSallee
} = require("../controllers/resource-management/salle/index");
const verifyToken = require("../../middlewares/guardAuth");

const route = require("express").Router();

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
route.post("/create-salle",verifyToken, createSalle);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-sales/:departementId
route.get("/get-sales/:facilityId",verifyToken, getAllSallesByDepartement);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-salle/:id
route.get("/get-salle/:id",verifyToken, getOneSalle);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-salle/:id
route.patch("/update-salle/:id", verifyToken, updateSalle);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe-from-salle/:salleId/:classeId
route.delete(
  "/delete-classe-from-salle/:salleId/:classeId",
  verifyToken,
  deleteClasseFromSalle
);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /departements/:departementId/salles/:id
route.delete(
  "/departements/:departementId/salles/:id",
  verifyToken,
  deleteSalle
);
route.delete("/delete-salle/:salleId",verifyToken,deleteSallee);

module.exports = route;
