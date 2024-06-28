const rm = new (require("../../utils/RouteManager"))()

const {
  addSubject,
  updateSubject,
  deleteSubject,
  getAllSubjects,
  getOneSubject,
  getSubjectTypesByInstructor,
  getSubjectTypesByClassAndInstructor,
  getSubjectTypesByClass,
  getSubjectsTypesByClassByRole,
} = require("../controllers/subjectController")

rm.post("/create-subject", addSubject)
rm.get("/all-subjects/:scholarityConfigId", getAllSubjects)
rm.get("/one-subject/:id", getOneSubject)
rm.patch("/update-subject/:id", updateSubject)
rm.delete("/delete-subject/:id", deleteSubject)
rm.get("/subject-types/:instructorId", getSubjectTypesByInstructor)
rm.get("/subject-types-by-class/:classId", getSubjectTypesByClass)
rm.get("/subject-types-by-class-and-instructor/:classId/:instructorId", getSubjectTypesByClassAndInstructor)

// Route for getting subjects by class and user role
rm.get("/subjects-types-by-class-and-role/:classId/:userId", getSubjectsTypesByClassByRole)


module.exports = rm
