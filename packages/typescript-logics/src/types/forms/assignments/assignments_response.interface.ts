/**
 * @interface IAssignmentResponse
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export interface IResponseMaterial {
  displayName: string;
  fileName: string;
}

export interface IAssignmentResponse {
  assignment: string;
  student: string;
  responseMaterials: IResponseMaterial[];
  responseNumber?: string;
  result?: string;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
