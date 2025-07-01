const rm = new (require("../../utils/RouteManager"))()

const { createSharedSubjectLycee, getAllSharedSubjectsLycee, getSharedSubjectsByIsPaidLycee, getOneSharedSubjectLycee, updateSharedSubjectLycee, deleteSharedSubjectlycee } = require("typescript-logics/lycee/controllers/bibliotheque/sharedSubject.controller.js");
const paginationMiddleware = require("../../middlewares/paginationMiddleware");

rm.post("/create-shared-subject", createSharedSubjectLycee)
rm.get("/all-shared-subjects/:scholarityConfigId", getAllSharedSubjectsLycee)
rm.get("/shared-subjects/paid",paginationMiddleware, getSharedSubjectsByIsPaidLycee)
rm.get("/get-one-shared-subject/:id", getOneSharedSubjectLycee)
rm.put("/update-shared-subject/:id", updateSharedSubjectLycee)
rm.delete("/delete-shared-subject/:id", deleteSharedSubjectlycee)



module.exports = rm