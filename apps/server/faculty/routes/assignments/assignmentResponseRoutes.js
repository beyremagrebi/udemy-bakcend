const rm = new (require('../../../utils/RouteManager'))()
const {addResponseAssignment,getResponseAssignment,getAllResponseByassignment,deleteResponse} = require('../../controllers/assignments/responseAssignementController');

const {upload} = require('../../../middlewares/multer')
rm.post('/assignment-depot/:assignmentId',upload.any(),addResponseAssignment)
rm.get('/get-assignment-response/:assignmentId',getResponseAssignment)
rm.get('/get-all-assignment-response/:assignmentId',getAllResponseByassignment)
rm.delete('delete-assignment-response/:responseId',deleteResponse)
module.exports = rm;
