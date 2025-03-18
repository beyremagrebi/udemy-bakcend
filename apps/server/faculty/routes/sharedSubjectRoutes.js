const rm = new (require("../../utils/RouteManager"))()

const {createSharedSubject,deleteSharedSubject,getAllSharedSubjects,getOneSharedSubject,getSharedSubjectsByIsPaid,updateSharedSubject} = require("../controllers/sharedSubjectController");

rm.post("/create-shared-subject", createSharedSubject)
rm.get("/all-shared-subjects/:scholarityConfigId", getAllSharedSubjects)
rm.get("/shared-subjects/paid", getSharedSubjectsByIsPaid)
rm.get("/get-one-shared-subject/:id", getOneSharedSubject)
rm.put("/update-shared-subject/:id", updateSharedSubject)
rm.delete("/delete-shared-subject/:id", deleteSharedSubject)



module.exports = rm