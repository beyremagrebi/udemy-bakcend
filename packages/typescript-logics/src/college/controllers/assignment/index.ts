/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  addNewAssignmentsToClass as addNewAssignmentsToClassCollege,
  deleteAssignment as deleteAssignmentCollege,
  getAllAssignmentByClass as getAllAssignmentByClassCollege,
  updateAssignment as updateAssignmentCollege,
} from './assignment.controller';

export {
  addResponseAssignment as addResponseAssignmentCollege,
  getResponseAssignment as getResponseAssignmentCollege,
} from './assignment_responce.controller';

export {
  addResultForAssignment as addResultForAssignmentCollege,
  getResultForAssignment as getResultForAssignmentCollege,
} from './assignment_result.controller';
