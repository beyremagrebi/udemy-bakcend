const rm = new (require("../../utils/RouteManager"))()

const {
  createFormation,
  getAllFormation,
  getOneFormation,
  deleteFormation,
  updateFormation,
} = require("../controllers/formationController")

rm.post("/create-formation", createFormation)
rm.get("/get-all-formations/:scholarityConfigId", getAllFormation)
rm.get("/get-one-formation/:formationId", getOneFormation)
rm.patch("/update-formation/:id", updateFormation)
rm.delete("/delete-formation/:id", deleteFormation)

module.exports = rm
