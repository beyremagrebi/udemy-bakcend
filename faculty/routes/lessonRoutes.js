const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/lessonController")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js")

rm.get("/", controller.getAllLessons)
rm.get("/by-subject-type/:subjectType", controller.getLessonsBySubjectType)
rm.get("/all-lessons-pagination", paginationMiddleware, controller.getAllLessonsPagination)
rm.post("/", controller.createLesson)
rm.patch("/:id", controller.updateLesson)
rm.delete("/:id", controller.deleteLessonByID)


module.exports = rm