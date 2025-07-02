const rm = new (require("../../utils/RouteManager"))()

const { createSharedSubjectCollege, getAllSharedSubjectsCollege, getSharedSubjectsByIsPaidCollege, getOneSharedSubjectCollege, updateSharedSubjectCollege, deleteSharedSubjectCollege } = require("typescript-logics/college/controllers/bibliotheque/sharedSubject.controller.js");
const paginationMiddleware = require("../../middlewares/paginationMiddleware");

rm.post("/create-shared-subject", createSharedSubjectCollege)
rm.get("/all-shared-subjects/:scholarityConfigId", getAllSharedSubjectsCollege)
rm.get("/shared-subjects/paid",paginationMiddleware, getSharedSubjectsByIsPaidCollege)
rm.get("/get-one-shared-subject/:id", getOneSharedSubjectCollege)
rm.put("/update-shared-subject/:id", updateSharedSubjectCollege)
rm.delete("/delete-shared-subject/:id", deleteSharedSubjectCollege)



module.exports = rm