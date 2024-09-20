const rm = new (require("../../utils/RouteManager"))()

const {
  createDepartement,
  deleteDepartement,
  getAllDepartments,
  getOneDepartement,
  updateDepartement,
  checkDepartementReferences,
  deleteDepartementReferences,
  getAllDepartementsWithPagination,
  updateDepartementDomaine,
} = require("../controllers/resource-management/departement/index")

// POST /api/add-department/:enterpriseId
rm.post("/add-department", createDepartement)//updated

// GET /api/all-departements
rm.get("/all-departements/:facilityId", getAllDepartments)

// GET /api/all-departements-pagination
rm.get("/all-departements-pagination/:facilityId", getAllDepartementsWithPagination)

// GET /api/get-departement/:id
rm.get("/get-departement/:code", getOneDepartement)

// PATCH /api/update-departement/:id
rm.patch("/update-departement/:code", updateDepartement)

// DELETE /api/delete-departement/:id
rm.delete("/delete-departement/:code", deleteDepartement)

// POST /api/check-departement-references/:id
rm.post("/check-departement-references/:code", checkDepartementReferences)

// PATCH /api/delete-departement-references/:id
rm.patch("/delete-departement-references/:code", deleteDepartementReferences)

// PATCH /api/update-departement-domaine/:id
rm.patch("/update-departement-domaine/:code", updateDepartementDomaine)

module.exports = rm
