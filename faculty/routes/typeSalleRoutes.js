const rm = new (require("../../utils/RouteManager"))()
const {
  createTypeSalle,
  getAllTypeSalle,
  getOneTypeSalle,
  updateTypeSalle,
  deleteTypeSalle,
} = require("../controllers/typeSalleController")

rm.post("/create-type-salle", createTypeSalle)
rm.get("/all-type-salles/:scholarityConfigId", getAllTypeSalle)
rm.get("/get-one-type-salle/:type-salleId", getOneTypeSalle)
rm.put("/update-type-salle/:id", updateTypeSalle)
rm.delete("/delete-type-salle/:id", deleteTypeSalle)

module.exports = rm
