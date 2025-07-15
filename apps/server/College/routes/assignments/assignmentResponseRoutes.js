const rm = new (require('../../../utils/RouteManager'))()
const {addResponseAssignment,getResponseAssignment,getAllResponsesByAssignment,deleteResponse} = require("typescript-logics/lycee/controllers/assignment/assignment_responce.controller.js");

const {upload} = require('../../../middlewares/multer');
const { uploadPreEnterprise } = require('../../../middlewares/storage-limit');
rm.post('/assignment-depot/:assignmentId',  uploadPreEnterprise,upload.any(),addResponseAssignment)
rm.get('/get-assignment-response/:assignmentId',getResponseAssignment)
rm.get('/get-all-assignment-response/:assignmentId',getAllResponsesByAssignment)
rm.delete('delete-assignment-response/:responseId',deleteResponse)
module.exports = rm;
