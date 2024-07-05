const rm = new (require("../../utils/RouteManager"))()

const { getLicenceById, getLicenceByEnterpriseId, updateLicence } = require("../controllers/licence")

// GET /api/get-licence-by-id/:id
rm.get("/get-licence-by-id/:id", getLicenceById)

// GET /api/get-licence-by-enterprise-id/:enterpriseId
rm.get("/get-licence-by-enterprise-id/:enterpriseId", getLicenceByEnterpriseId)

// PATCH /api/update-enterprise-licence/:id
rm.patch("/update-enterprise-licence/:id", updateLicence)

module.exports = rm