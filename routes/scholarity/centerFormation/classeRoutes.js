const express = require("express");
const router = express.Router();
const verifyToken = require("../../../middlewares/guardAuth.js");

const {addClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/addClasee");
const {getAllClasses, getOneClasse,getStudentsByClasse, getSubjectsByClasse, getUsersByClasseId} = require("../../../controllers/scholarity/centerFormation/ClasseController/getClasse");
const {updateClasse, updateStudentInClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/updateClasse");
const {deleteClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/deleteClasse");
// Defining the routes for adding a new class
router.post("/create-classe", verifyToken, addClasse);
// get all classes with scholarityConfigId
router.get("/get-all-classes/:scholarityConfigId", verifyToken, getAllClasses);
// get one class by id with scholarityConfigId as query parameter
router.get("/get-classe/:id", verifyToken, getOneClasse);
// get students by class id
router.get("/classes/:id/students", verifyToken, getStudentsByClasse);
// update class with class id as query parameter
router.patch("/update-classe/:id", verifyToken, updateClasse);
// update student in class with class id as query parameter
router.patch("/update-student-in-classe/:id", verifyToken, updateStudentInClasse);
// delete class with class id as query parameter
router.delete("/delete-classe/:id", verifyToken, deleteClasse);
// Route to get subjects by class ID
router.get('/classe/:id/subjects', verifyToken,getSubjectsByClasse);

router.get("/get-students/:facilityId/class/:classeId", verifyToken, getUsersByClasseId);


module.exports = router;