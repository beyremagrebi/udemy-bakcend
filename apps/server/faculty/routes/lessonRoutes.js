const rm = new (require("../../utils/RouteManager.js"))()

const controller = require("../controllers/lessonController.js")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js")

rm.get("/", controller.getAllLessons)
rm.get("/by-subject/:subjectId", controller.getBySubject);
rm.get("/by-subject-and-class", controller.getBySubjectAndClass);
rm.get("/by-subject-type", controller.getLessonsBySubjectType)
rm.get("/by-subject-type-and-class", controller.getLessonsBySubjectTypeAndClass)
rm.get("/one-lesson/:id", controller.getOneLessonFaculty)
rm.get("/by-subject-type-pagination/:id", paginationMiddleware, controller.getLessonsBySubjectTypePagination)
rm.get("/all-lessons-pagination", paginationMiddleware, controller.getAllLessonsPagination);
rm.get("/get-all-lessons-by-shared-subject", controller.getAllLessonsBySharedSubjectId)
rm.post("/create-lesson", controller.createLesson)
rm.patch("/update-lesson/:id", controller.updateLesson)
rm.patch("/lock-unlock-lesson/:id", controller.lockUnlockLesson)
rm.delete("/delete-lesson/:id", controller.deleteLesson)
rm.delete("/delete-files-from-lesson/:id", controller.deleteFilesOfLesson)
rm.put('/update-study-material', controller.updateStudyMaterial)

module.exports = rm