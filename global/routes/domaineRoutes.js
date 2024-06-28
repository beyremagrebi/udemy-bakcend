const rm = new (require("../../utils/RouteManager"))()

const {
  createDomaine,
  getAllDomain,
  getDomainByCode,
  checkDomaineReferences,
  deleteDomaine,
  deleteDomaineReferences,
  updateDomain,
} = require("../controllers/resource-management/domaine")


rm.post("/create-domaine", createDomaine)
rm.get("/all-domaines/:facilityId", getAllDomain)
rm.get("/domaine/:code", getDomainByCode)

rm.patch("/update-domaine/:code", updateDomain)

rm.delete("/delete-domaine/:code", deleteDomaine)
rm.post("/check-domaine-references/:code", checkDomaineReferences)
rm.patch("/delete-domaine-references/:code", deleteDomaineReferences)

module.exports = rm