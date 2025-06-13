const rm = new (require("../../utils/RouteManager.js"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware.js")
const controller = require("../controllers/lessonController.js")

rm.get("/by-subject-and-class", controller.getBySubjectAndClass);
rm.get("/by-subject/:subjectId", controller.getBySubject);
rm.get("/get-all-lessons", controller.getAllLessons)
rm.get("/get-all-lessons-pagination", paginationMiddleware, controller.getAllLessonsPagination)
rm.get("/get-lesson/:id", controller.getOneLesson)
rm.post("/create-lesson", controller.createLesson)
rm.patch("/update-lesson/:id", controller.updateLesson)
rm.patch("/lock-unlock-lesson/:id", controller.lockUnlockLesson)
rm.delete("/delete-lesson/:id", controller.deleteLesson)
rm.delete("/delete-files-from-lesson/:id", controller.deleteFilesOfLesson)
rm.put('/update-study-material', controller.updateStudyMaterial)
rm.get("/get-all-lessons-by-class/:classeId", controller.getAllLessonByClass)
rm.get("/get-all-study-materials-by-subject/:subjectId", controller.getAllStudyMaterialBySubject)
module.exports = rm