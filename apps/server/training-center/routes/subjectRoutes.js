const rm = new (require("../../utils/RouteManager.js"))()

const { uploadMemory } = require("../../middlewares/multer-memory.js")

const {
  createSubject,
  getAllSubjects,
  getOneSubject,
  updateSubject,
  deleteSubject,
  getInstructorsBySubject,
  getSubjectsByInstructor,
  getSubjectsByClasseAndInstructor,
  addBlockedStudentsToSubject,
  getSubjectsByClasseAndStudent,
  getSubjectsByClassByRole,
  createSubjectsFromExcel,
  checkSubjectAssociation,
  getAllSubjectsPagination,
  addBlockedStudentsToSubjectMobile,
  shareSubject,
} = require("../controllers/subjectController.js")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");
const { uploadPreEnterprise } = require("../../middlewares/storage-limit.js");

rm.post("/create-subject", createSubject)
rm.get("/all-subjects/:scholarityConfigId", getAllSubjects)
rm.get("/get-one-subject/:subjectId", getOneSubject)
rm.put("/update-subject/:id", updateSubject)
rm.delete("/delete-subject/:id", deleteSubject)
rm.get("/instructors-by-subject/:subjectId", getInstructorsBySubject)
rm.get("/subject-by-class/:classId/:userId", getSubjectsByClasseAndStudent)
rm.get("/subject-by-Instructor/:instructorId", getSubjectsByInstructor)
rm.get("/subject-by-class-and-instructor/:classId/:instructorId", getSubjectsByClasseAndInstructor)
// black list students
rm.put("/add-blocked-students-to-subject/:subjectId/:classeId", addBlockedStudentsToSubject)

rm.put("/add-blocked-students/:studentId/:classeId", addBlockedStudentsToSubjectMobile)
// route for getting subjects by class and role
rm.get("/subjects-by-class-and-role/:classId/:userId", getSubjectsByClassByRole)

rm.post("/upload-subjects",  uploadPreEnterprise, uploadMemory.single("file"), createSubjectsFromExcel)
rm.get("/check-subject-association/:id", checkSubjectAssociation);
rm.get("/all-subjects-pagination/:scholarityConfigId", paginationMiddleware, getAllSubjectsPagination)
rm.post('/subjects/:subjectId/share', shareSubject);

module.exports = rm