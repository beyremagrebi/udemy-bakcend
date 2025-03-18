const rm = new (require("../../utils/RouteManager.js"))()
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

const {
  getByClass,
  addSubject,
  updateSubject,
  deleteSubject,
  getAllSubjects,
  getOneSubject,
  getByInstructor,
  getSubjectTypesByInstructor,
  getSubjectTypesByClassAndInstructor,
  getSubjectTypesByClass,
  getAllSubjectsPagination,
  getSubjectsByClassByRole,
  getBlocBySubjectType,
  getInstructorBySubjectType,
  getAllSubjectsByParcour,
} = require("../controllers/subjectController.js")

rm.get("/by-class/:class", getByClass)
rm.post("/create-subject", addSubject)
rm.get("/all-subjects/:scholarityConfigId", getAllSubjects)
rm.get("/all-subjects-by-parcour/:scholarityConfigId/:parcourId", getAllSubjectsByParcour)
rm.get("/subject-by-Instructor/:instructorId", getByInstructor)
rm.get("/one-subject/:id", getOneSubject)
rm.patch("/update-subject/:id", updateSubject)
rm.delete("/delete-subject/:id", deleteSubject)
rm.get("/subject-types/:instructorId", getSubjectTypesByInstructor)
rm.get("/subject-types-by-class/:classId", getSubjectTypesByClass)
rm.get("/subject-types-by-class-and-instructor/:classId/:instructorId", getSubjectTypesByClassAndInstructor)
rm.get("/all-subjects-pagination/:scholarityConfigId", paginationMiddleware, getAllSubjectsPagination)
rm.get("/get-bloc-bySubjectType/:id", getBlocBySubjectType)
rm.get("/get-Instructor-bySubjectType/:id", getInstructorBySubjectType)

// Route for getting subjects by class and user role
rm.get("/subjects-by-class-and-role/:classId/:userId", getSubjectsByClassByRole)


module.exports = rm
