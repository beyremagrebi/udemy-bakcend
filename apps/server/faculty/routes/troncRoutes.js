const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  CreateTroncs,
  updateTronc,
  deleteTronc,
  getAllTroncs,
  getOneTronc,
  getTroncsByDepartement,
  getAllTroncsPagination,
} = require("../controllers/troncController.js")

rm.post("/create-tronc", CreateTroncs)
rm.get("/all-troncs/:scholarityConfigId", getAllTroncs)
rm.get("/get-one-tronc/:troncId", getOneTronc)
rm.get("/get-troncs-by-departement/:departementId", getTroncsByDepartement)
rm.patch("/update-tronc/:id", updateTronc)
rm.delete("/delete-tronc/:id", deleteTronc)
rm.get("/all-troncs-pagination/:scholarityConfigId", paginationMiddleware, getAllTroncsPagination); // Route with pagination


module.exports = rm
