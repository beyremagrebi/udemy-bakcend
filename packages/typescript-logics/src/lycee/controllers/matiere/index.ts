/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  createLesson as createLessonLycee,
  deleteFilesOfLesson as deleteFilesOfLessonLycee,
  deleteLesson as deleteLessonLycee,
  getLessonsBySubjectTypePagination as getLessonsBySubjectTypeLyceePagination,
  lockUnlockLesson as lockUnlockLessonLycee,
  updateLesson as updateLessonLycee,
  updateStudyMaterial as updateStudyMaterialLycee,
} from './lesson.controller';
