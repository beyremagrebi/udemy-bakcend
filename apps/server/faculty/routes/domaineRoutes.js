const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  createDomaine,
  getAllDomain,
  getOneDomain,
  updateDomain,
  deleteDomaine,
  getAllDomainPagination,
  getDomainDepartmentsPagination,
} = require("../controllers/domaineController.js")


rm.post("/create-domaine", createDomaine)
rm.get("/all-domaines/:scholarityConfigId", getAllDomain)
rm.get("/get-one-domaine/:domaineId", getOneDomain)
rm.put("/update-domaine/:id", updateDomain)
rm.delete("/delete-domaine/:id", deleteDomaine)
rm.get("/all-domaines-pagination/:scholarityConfigId", paginationMiddleware, getAllDomainPagination);
rm.get("/domain-departments-pagination/:domainId", paginationMiddleware, getDomainDepartmentsPagination);

module.exports = rm
