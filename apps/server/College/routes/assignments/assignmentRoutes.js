const rm = new (require('../../../utils/RouteManager'))()

const {
  getAllAssignmentByClass,
  addNewAssignmentsToClass,
  deleteAssignment,
  updateAssignment
} = require("typescript-logics/college/controllers/assignment/assignment.controller.js"); 
const {upload} = require('../../../middlewares/multer');
const { uploadPreEnterprise } = require('../../../middlewares/storage-limit');

rm.get('/get-all-assignment/:classId', getAllAssignmentByClass);
rm.post('/add-new-assignment/:classId',  uploadPreEnterprise, upload.any(), addNewAssignmentsToClass);
rm.put('/update-assignment/:assignmentId',  uploadPreEnterprise, upload.any(), updateAssignment);
rm.delete('/delete-assignment/:assignmentId', deleteAssignment);

module.exports = rm;