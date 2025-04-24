const { deleteSubject, getAllSubjects, getAllSubjectsPagination, getOneSubject, updateSubject, createSubject } = require("../../controllers/PlansDetude/subjectController");
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const rm = new (require("../../../utils/RouteManager"))(false);

const { getSubjectsByClassByRole } = require("typescript-logics/lycee/controllers/plans-detude/classe.details.controller.js");
const { getSubjectTypesByClassAndInstructor } = require("typescript-logics/lycee/controllers/plans-detude/classe.controller.js");

rm.post("/create-subject", createSubject);
rm.get("/all-subjects/:scholarityConfigId", getAllSubjects);
rm.get("/all-subjects-pagination/:scholarityConfigId", paginationMiddleware, getAllSubjectsPagination);
rm.get("/get-one-subject/:id", getOneSubject);
rm.patch("/update-subject/:id", updateSubject);
rm.delete("/delete-subject/:id", deleteSubject);
rm.get("/subjects-by-class-and-role/:classId/:userId", getSubjectsByClassByRole)
rm.get("/subject-types-by-class-and-instructor/:classId/:instructorId", getSubjectTypesByClassAndInstructor)

module.exports = rm;
