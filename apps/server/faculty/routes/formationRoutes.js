const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createFormation,
  getAllFormation,
  getOneFormation,
  deleteFormation,
  updateFormation,
  getAllFormationPagination,
} = require("../controllers/formationController.js")

rm.post("/create-formation", createFormation)
rm.get("/get-all-formations/:scholarityConfigId", getAllFormation)
rm.get("/all-formations-pagination/:scholarityConfigId", paginationMiddleware, getAllFormationPagination)
rm.get("/get-one-formation/:formationId", getOneFormation)
rm.patch("/update-formation/:id", updateFormation)
rm.delete("/delete-formation/:id", deleteFormation)

module.exports = rm
