const rm = new (require("../../utils/RouteManager"))()

const {
  createDepartement,
  getAllDepartement,
  getOneDepartement,
  UpdateDepartement,
  deleteDepartement,
} = require("../controllers/departementController")

// POST /api/add-department/:enterpriseId
rm.post("/add-department", createDepartement)//updated

// GET /api/all-departements
rm.get("/all-departements/:scholarityConfigId", getAllDepartement)

// GET /api/get-departement/:id
rm.get("/get-departement/:departementId", getOneDepartement)

// PUT /api/update-departement/:id
rm.put("/update-departement/:id", UpdateDepartement)

rm.delete("/delete-departement/:id", deleteDepartement)

module.exports = rm
