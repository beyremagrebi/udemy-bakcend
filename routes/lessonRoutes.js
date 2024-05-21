const express = require("express");
const router = express.Router();
const { upload } = require("../utils/multer.js");
const verifyToken = require("../middlewares/guardAuth.js");

const {addLesson} =  require("../controllers/resource-management/lesson/addLesson.js");
const {getAllLessons} = require("../controllers/resource-management/lesson/get-all-lessons.js");
const {deleteLessonByID, deletefileByfilename} = require("../controllers/resource-management/lesson/deleteLesson.js");


// a route with subject param to add a lesson
router.post("/lesson/create-lesson", verifyToken, upload.array("support"), addLesson);

// a route with subject param to get all lessons
router.get("/lesson/get-all-lessons", verifyToken, getAllLessons);
// a route with lesson param to delete a lesson
router.delete("/lesson/delete-lesson/:lessonId", verifyToken, deleteLessonByID);
// a route with filename param to delete a file
router.delete("/lesson/delete-file", verifyToken, deletefileByfilename);




module.exports = router;