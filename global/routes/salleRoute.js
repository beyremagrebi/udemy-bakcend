const rm = new (require("../../utils/RouteManager"))()

const {
  createSalle,
  getAllSallesByDepartement,
  getOneSalle,
  updateSalle,
  deleteClasseFromSalle,
  deleteSalle,
  deleteSallee,
} = require("../controllers/resource-management/salle/index")

// POST /api/create-salle
rm.post("/create-salle", createSalle)

// GET /api/get-sales/:departementId
rm.get("/get-sales/:facilityId", getAllSallesByDepartement)

// GET /api/get-salle/:id
rm.get("/get-salle/:id", getOneSalle)

// PATCH /api/update-salle/:id
rm.patch("/update-salle/:id", updateSalle)

// DELETE /api/delete-classe-from-salle/:salleId/:classeId
rm.delete("/delete-classe-from-salle/:salleId/:classeId", deleteClasseFromSalle)

// DELETE /departements/:departementId/salles/:id
rm.delete("/departements/:departementId/salles/:id", deleteSalle)
rm.delete("/delete-salle/:salleId", deleteSallee)

module.exports = rm
