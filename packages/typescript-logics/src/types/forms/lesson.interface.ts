/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export interface ILessonForm {
  titre: string;
  description: string;
  studyMaterials?: {
    displayName?: string;
    fileName?: string;
  }[];
  SubjectTypeId?: string;
  instructorId?: string;
  classeId?: string;
  sharedSubjectId?: string;
  quizzes?: string[];
  meetCode?: string;
  isLocked?: boolean;
}
