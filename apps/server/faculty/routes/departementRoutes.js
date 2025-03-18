const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createDepartement,
  getAllDepartement,
  getOneDepartement,
  UpdateDepartement,
  deleteDepartement,
  getAllDepartementPagination,
} = require("../controllers/departementController.js")

// POST /api/add-department/:enterpriseId
rm.post("/add-department", createDepartement)//updated

// GET /api/all-departements
rm.get("/all-departements/:scholarityConfigId", getAllDepartement)

// GET /api/get-departement/:id
rm.get("/get-departement/:departementId", getOneDepartement)

// PUT /api/update-departement/:id
rm.put("/update-departement/:id", UpdateDepartement)

rm.delete("/delete-departement/:id", deleteDepartement)
rm.get("/all-departements-pagination/:scholarityConfigId", paginationMiddleware, getAllDepartementPagination);
module.exports = rm
