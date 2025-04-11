const rm = new (require("../../utils/RouteManager.js"))();
const {getLessonsBySubjectTypePagination, createLesson ,updateLesson} = require("typescript-logics/lycee/controllers/matiere/lesson.controller.js");

 rm.get("/by-subject-type-pagination/:id", getLessonsBySubjectTypePagination);
rm.post("/create-lesson", createLesson)
rm.patch("/update-lesson/:id", updateLesson)

module.exports = rm;
