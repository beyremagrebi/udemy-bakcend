const rm = new (require("../../utils/RouteManager"))()

const {
  CreateFiliere,
  getAllFiliere,
  getOneFiliere,
  deleteFiliere,
  updateFiliere,
  getFiliereByDepartement,
} = require("../controllers/filiereController")

rm.post("/create-filiere", CreateFiliere)
rm.get("/all-filiere/:scholarityConfigId", getAllFiliere)
rm.get("/one-filiere/:filiereId", getOneFiliere)
rm.get("/get-filiere-by-departement/:departementId", getFiliereByDepartement)
rm.patch("/update-filiere/:id", updateFiliere)
rm.delete("/delete-filiere/:id", deleteFiliere)

module.exports = rm