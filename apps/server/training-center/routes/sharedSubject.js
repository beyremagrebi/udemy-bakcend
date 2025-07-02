const rm = new (require("../../utils/RouteManager.js"))()


const paginationMiddleware = require("../../middlewares/paginationMiddleware.js")
const {
  createSharedSubject,
  getOneSharedSubject,
  getAllSharedSubjects,
  updateSharedSubject,
  deleteSharedSubject,
  getSharedSubjectsByIsPaid
} = require("../controllers/sharedSubjectController.js")

rm.post("/create-shared-subject", createSharedSubject)
rm.get("/all-shared-subjects/:scholarityConfigId", getAllSharedSubjects)
rm.get("/shared-subjects/paid",paginationMiddleware, getSharedSubjectsByIsPaid)
rm.get("/get-one-shared-subject/:id", getOneSharedSubject)
rm.put("/update-shared-subject/:id", updateSharedSubject)
rm.delete("/delete-shared-subject/:id", deleteSharedSubject)



module.exports = rm