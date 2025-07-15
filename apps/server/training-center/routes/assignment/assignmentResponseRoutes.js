const rm = new (require('../../../utils/RouteManager'))();
const {addAssignmentResponse,getAllResponseByAssignment,deleteResponse,getResponseAssignment} = require('../../controllers/assignments/assignmentResponseController');

const {upload} = require('../../../middlewares/multer');
const { uploadPreEnterprise } = require('../../../middlewares/storage-limit');


rm.post('/assignment-depot/:assignmentId',  uploadPreEnterprise,upload.any(),addAssignmentResponse);
rm.get('/get-assignment-response/:assignmentId',getResponseAssignment);
rm.get('/get-all-assignment-response/:assignmentId',getAllResponseByAssignment);
rm.delete('delete-assignment-response/:responseId',deleteResponse);

module.exports = rm;
