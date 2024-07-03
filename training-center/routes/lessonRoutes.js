const express = require("express");
const router = express.Router();
const verifyToken = require("../../middlewares/guardAuth.js");
const controller = require("../controllers/lessonController.js");

// Defining the routes for adding a new lesson
router.post("/create-lesson", verifyToken, controller.createLesson);
// Defining the routes for getting all lessons
router.get('/get-all-lessons', verifyToken, controller.getAllLessons);
// Defining the routes for getting lesson by id
router.get('/get-lesson/:id', verifyToken, controller.getOneLesson);
// Defining the routes for updating lesson by id
router.patch('/update-lesson/:id', verifyToken, controller.updateLesson);
router.patch('/lock-unlock-lesson/:id', verifyToken, controller.lockUnlockLesson);
// Defining the routes for deleting lesson by id
router.delete('/delete-lesson/:id', verifyToken, controller.deleteLesson);
// Defining the routes 
router.delete("/delete-files-from-lesson/:id",verifyToken, controller.deleteFilesOfLesson)
router.put('/update-study-material', verifyToken,controller.updateStudyMaterial)


module.exports = router;