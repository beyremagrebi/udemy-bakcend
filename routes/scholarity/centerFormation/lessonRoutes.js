const express = require("express");
const router = express.Router();
const verifyToken = require("../../../middlewares/guardAuth.js");
const { upload } = require("../../../utils/multer.js");
const { createLesson,getAllLessons,getOneLesson,updateLesson,deleteLesson ,deleteFilesOfLesson} = require("../../../controllers/scholarity/centerFormation/lessonController.js");


// Defining the routes for adding a new lesson
router.post("/create-lesson", verifyToken,upload.array("support"), createLesson);

// Defining the routes for getting all lessons
 router.get('/get-all-lessons', verifyToken, getAllLessons);
 // Defining the routes for getting lesson by id
 router.get('/get-lesson/:id',verifyToken,getOneLesson);
 // Defining the routes for updating lesson by id
 router.patch('/update-lesson/:id',verifyToken,upload.array("support"),updateLesson);
    // Defining the routes for deleting lesson by id
router.delete('/delete-lesson/:id',verifyToken,deleteLesson);
// Defining the routes 
router.delete('/delete-files-from-lesson/:id',verifyToken,deleteFilesOfLesson)




module.exports = router;