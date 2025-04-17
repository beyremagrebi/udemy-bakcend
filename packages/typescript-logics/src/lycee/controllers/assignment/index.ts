/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export {
  getAllAssignmentByClass as getAllAssignmentByClassLycee,
  addNewAssignmentsToClass as addNewAssignmentsToClassLycee,
  updateAssignment as updateAssignmentLycee,
  deleteAssignment as deleteAssignmentLycee,

} from "./assignment.controller";

export {
  addResponseAssignment as addResponseAssignmentLycee,
  getResponseAssignment as getResponseAssignmentLycee
} from "./assignment_responce.controller";

export {
  addResultForAssignment as addResultForAssignmentLycee,
  getResultForAssignment as getResultForAssignmentLycee,
} from "./assignment_result.controller";
