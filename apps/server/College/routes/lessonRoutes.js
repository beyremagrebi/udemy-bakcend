const rm = new (require("../../utils/RouteManager.js"))()

const { createLesson} = require("typescript-logics/college/controllers/matiere/lesson.controller.js");

// rm.get("/by-subject-type-pagination/:id", getLessonsBySubjectTypePagination)
rm.post("/create-lesson", createLesson)

module.exports = rm
