/**
 * @interface IAssignmentForm
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export interface IAssignmentForm {
  title: string;
  description?: string;
  subjectId: string;
  classeId: string;
  creatorId: string;
  assignmentType: 'quiz' | 'file';
  quizId?: string;
  responseAssignmentIds: string[];
  date: Date;
  isLocked?: boolean;
  assignmentMaterials: Array<{
    displayName: string;
    fileName: string;
  }>;
}
