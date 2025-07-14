const rm = new (require("../../utils/RouteManager.js"))()

const { getLessonsBySubjectTypePagination,createLesson,updateLesson,deleteLesson,lockUnlockLesson,deleteFilesOfLesson,updateStudyMaterial, getAllLessonsBySharedSubjectIdCollege, getLessonByClass, getAllStudyMaterialBySubject} = require("typescript-logics/college/controllers/matiere/lesson.controller.js");

rm.get("/by-subject-type-pagination/:id", getLessonsBySubjectTypePagination)
rm.post("/create-lesson", createLesson)
rm.patch("/update-lesson/:id", updateLesson)
rm.delete("/delete-lesson/:id", deleteLesson)
rm.patch("/lock-unlock-lesson/:id",lockUnlockLesson)
rm.delete("/delete-files-from-lesson/:id", deleteFilesOfLesson)
rm.put('/update-study-material', updateStudyMaterial)
rm.get("/get-all-lessons-by-shared-subject",getAllLessonsBySharedSubjectIdCollege)
rm.get("/get-all-lesson-by-class/:classeId", getLessonByClass)
rm.get("/get-all-study-materials-by-subject/:subjectId", getAllStudyMaterialBySubject)
module.exports = rm
