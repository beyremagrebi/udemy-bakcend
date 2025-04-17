const rm = new (require('../../../utils/RouteManager'))()
const {addResponseAssignment,getResponseAssignment,deleteResponse,getAllResponsesByAssignment} = require("typescript-logics/lycee/controllers/assignment/assignment_responce.controller.js");

const {upload} = require('../../../middlewares/multer')
rm.post('/assignment-depot/:assignmentId',upload.any(),addResponseAssignment)
rm.get('/get-assignment-response/:assignmentId',getResponseAssignment)
rm.get('/get-all-assignment-response/:assignmentId',getAllResponsesByAssignment)
rm.delete('delete-assignment-response/:responseId',deleteResponse)
module.exports = rm;
