/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  getLessonsBySubjectTypePagination as getLessonsBySubjectTypeCollegePagination,
  createLesson as createLessonCollege,
  updateLesson as updateLessonCollege,
  deleteLesson as deleteLessonCollege,
  lockUnlockLesson as lockUnlockLessonCollege,
  deleteFilesOfLesson as deleteFilesOfLessonCollege,
  updateStudyMaterial as updateStudyMaterialCollege,

} from "./lesson.controller";
