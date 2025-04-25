/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  addNewAssignmentsToClass as addNewAssignmentsToClassLycee,
  deleteAssignment as deleteAssignmentLycee,
  getAllAssignmentByClass as getAllAssignmentByClassLycee,
  updateAssignment as updateAssignmentLycee,
} from './assignment.controller';

export {
  addResponseAssignment as addResponseAssignmentLycee,
  getResponseAssignment as getResponseAssignmentLycee,
} from './assignment_responce.controller';

export {
  addResultForAssignment as addResultForAssignmentLycee,
  getResultForAssignment as getResultForAssignmentLycee,
} from './assignment_result.controller';
