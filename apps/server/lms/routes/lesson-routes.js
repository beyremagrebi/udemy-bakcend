const { addLessonLms, updateLessonLms, deleteLessonLms, getAllLessons, getLessonLmsByModuleCourseAndClass } = require("../controller/lesson-controller")

const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-lesson", addLessonLms)
rm.put("/update-lesson/:lessonId", updateLessonLms)
rm.get("/get-lesson-by-module-courses/:classId/:moduleId/:courseId",getLessonLmsByModuleCourseAndClass )
rm.get("/get-all-lessons",getAllLessons )

rm.delete("/delete-lesson/:lessonId", deleteLessonLms)
module.exports = rm;