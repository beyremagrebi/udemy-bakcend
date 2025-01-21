const rm = new (require('../../../utils/RouteManager'))();
const {addAssignmentResponse,getAllResponseByAssignment,deleteResponse,getResponseAssignment} = require('../../controllers/assignments/assignmentResponseController');

const {upload} = require('../../../middlewares/multer');


rm.post('/assignment-depot/:assignmentId',upload.any(),addAssignmentResponse);
rm.get('/get-assignment-response/:assignmentId',getResponseAssignment);
rm.get('/get-all-assignment-response/:assignmentId',getAllResponseByAssignment);
rm.delete('delete-assignment-response/:responseId',deleteResponse);

module.exports = rm;
