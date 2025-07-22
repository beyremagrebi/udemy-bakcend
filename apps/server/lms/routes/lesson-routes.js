const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-lesson", addLessonLms)
rm.put("/update-lesson/:lessonId", updateLessonLms)
rm.get("/get-by-module/:moduleId",getLessonLms )
rm.delete("/delete-course/:lesson", deleteLessonLms)
module.exports = rm;