/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  getLessonsBySubjectTypePagination as getLessonsBySubjectTypeLyceePagination,
  createLesson as createLessonLycee,
  updateLesson as updateLessonLycee,
  deleteLesson as deleteLessonLycee,
  lockUnlockLesson as lockUnlockLessonLycee,
  deleteFilesOfLesson as deleteFilesOfLessonLycee,
  updateStudyMaterial as updateStudyMaterialLycee,
} from "./lesson.controller";
