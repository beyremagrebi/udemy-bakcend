/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  getAllAssignmentByClass as getAllAssignmentByClassCollege,
  addNewAssignmentsToClass as addNewAssignmentsToClassCollege,
  updateAssignment as updateAssignmentCollege,
  deleteAssignment as deleteAssignmentCollege,

} from "./assignment.controller";

export {
  addResponseAssignment as addResponseAssignmentCollege,
  getResponseAssignment as getResponseAssignmentCollege
} from "./assignment_responce.controller";

export {
  addResultForAssignment as addResultForAssignmentCollege,
  getResultForAssignment as getResultForAssignmentCollege,
} from "./assignment_result.controller";
