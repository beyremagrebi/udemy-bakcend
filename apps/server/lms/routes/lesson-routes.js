const lessonUpload = require("../../middlewares/lesson-upload")
const { addLessonLms, updateLessonLms, deleteLessonLms, getLessonLmsByModuleCourse, getAllLessons } = require("../controller/lesson-controller")

const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-lesson",lessonUpload.array('files',10), addLessonLms)
rm.put("/update-lesson/:lessonId",lessonUpload.array('files',10), updateLessonLms)
rm.get("/get-lesson-by-module-courses/:moduleId/:courseId",getLessonLmsByModuleCourse )
rm.get("/get-all-lessons",getAllLessons )

rm.delete("/delete-lesson/:lessonId", deleteLessonLms)
module.exports = rm;