const { createSubject, deleteSubject, getAllSubjects, getAllSubjectsPagination, getOneSubject, updateSubject } = require("../../controllers/PlansDetude/subjectController");
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const rm = new (require("../../../utils/RouteManager"))(false); //todo change

rm.post("/create-subject", createSubject);
rm.get("/all-subjects/:scholarityConfigId", getAllSubjects);
rm.get("/all-subjects-pagination/:scholarityConfigId", paginationMiddleware, getAllSubjectsPagination);
rm.get("/get-one-subject/:id", getOneSubject);
rm.patch("/update-subject/:id", updateSubject);
rm.delete("/delete-subject/:id", deleteSubject);

module.exports = rm;