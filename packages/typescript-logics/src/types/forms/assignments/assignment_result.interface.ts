/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 * @interface IAssignmentResultForm
 * Represents the structure of an assignment result form.
 */
export interface IAssignmentResultForm {
  response: string;
  student: string;
  instructor: string;
  note: number;
  feedback?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
