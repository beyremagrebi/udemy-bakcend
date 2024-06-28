const rm = new (require("../../utils/RouteManager"))()

const {
  CreateTroncs,
  updateTronc,
  deleteTronc,
  getAllTroncs,
  getOneTronc,
  getTroncsByDepartement,
} = require("../controllers/troncController")

rm.post("/create-tronc", CreateTroncs)
rm.get("/all-troncs/:scholarityConfigId", getAllTroncs)
rm.get("/get-one-tronc/:troncId", getOneTronc)
rm.get("/get-troncs-by-departement/:departementId", getTroncsByDepartement)
rm.patch("/update-tronc/:id", updateTronc)
rm.delete("/delete-tronc/:id", deleteTronc)

module.exports = rm
