const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  CreateFiliere,
  getAllFiliere,
  getOneFiliere,
  deleteFiliere,
  updateFiliere,
  getFiliereByDepartement,
  getAllFilierePagination,
} = require("../controllers/filiereController.js")

rm.post("/create-filiere", CreateFiliere)
rm.get("/all-filiere/:scholarityConfigId", getAllFiliere)
rm.get("/all-filiere-pagination/:scholarityConfigId", paginationMiddleware, getAllFilierePagination)
rm.get("/one-filiere/:filiereId", getOneFiliere)
rm.get("/get-filiere-by-departement/:departementId", getFiliereByDepartement)
rm.patch("/update-filiere/:id", updateFiliere)
rm.delete("/delete-filiere/:id", deleteFiliere)

module.exports = rm