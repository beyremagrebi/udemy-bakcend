const express = require("express");
const router = express.Router();
const verifyToken = require("../../../middlewares/guardAuth.js");
const { upload } = require("../../../utils/multer.js");
const { createLesson,getAllLessons } = require("../../../controllers/scholarity/centerFormation/lessonController.js");


// Defining the routes for adding a new lesson
router.post("/create-lesson", verifyToken,upload.array("support"), createLesson);

// Defining the routes for getting all lessons
 router.get("/get-all-lessons/:scholarityConfigId:subjectId:instructorId:classeId", verifyToken, getAllLessons);





module.exports = router;