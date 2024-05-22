const express = require("express");
const router = express.Router();
const verifyToken = require("../../../middlewares/guardAuth.js");

const {addClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/addClasee");
const {getAllClasses, getOneClasse,getStudentsByClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/getClasse");
const {updateClasse, updateStudentInClasse, updateInstructorInClasse, updateSubjectInClasse} = require("../../../controllers/scholarity/centerFormation/ClasseController/updateClasse");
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
//update instructors in class with class id as query
router.patch("/update-student-in-classe/:id", verifyToken, updateInstructorInClasse);
// update subject in class with class id as query
router.patch("/update-subject-in-classe/:id", verifyToken, updateSubjectInClasse);
// delete class with class id as query parameter
router.delete("/delete-classe/:id", verifyToken, deleteClasse);


module.exports = router;