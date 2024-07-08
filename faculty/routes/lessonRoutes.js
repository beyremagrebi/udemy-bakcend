const rm = new (require("../../utils/RouteManager"))()

const { addLesson } = require("../controllers/lesson/addLesson.js")
const { getAllLessons, getLessonsBySubjectType, getAllLessonsPagination } = require("../controllers/lesson/get-all-lessons.js")
const { deleteLessonByID, deleteFileByFilename } = require("../controllers/lesson/deleteLesson.js")
const { updateLesson } = require("../controllers/lesson/updateLesson.js")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");

// a route with subject param to add a lesson
rm.post("/create-lesson", addLesson)
// a route with lessonID param to update a lesson
rm.patch("/update-lesson/:lessonId", updateLesson)
// a route with subject param to get all lessons
rm.get("/get-all-lessons", getAllLessons)
// a route with lesson param to delete a lesson
rm.delete("/delete-lesson/:lessonId", deleteLessonByID)
// a route with filename param to delete a file
rm.delete("/delete-file", deleteFileByFilename)

rm.get("/get-all-lessons-by-subjectId/:subjectType", getLessonsBySubjectType)
rm.get("/all-lessons-pagination", paginationMiddleware, getAllLessonsPagination); // Route with pagination

module.exports = rm