const express = require("express");
const router = express.Router();
const { upload } = require("../../utils/multer.js");
const verifyToken = require("../../middlewares/guardAuth.js");

const {addLesson} =  require("../controllers/lesson/addLesson.js");
const {getAllLessons,getLessonsBySubjectType} = require("../controllers/lesson/get-all-lessons.js");
const {deleteLessonByID, deletefileByfilename} = require("../controllers/lesson/deleteLesson.js");
const {updateLesson} = require("../controllers/lesson/updateLesson.js");


// a route with subject param to add a lesson
router.post("/lesson/create-lesson", verifyToken, upload.array("support"), addLesson);
// a route with lessonID param to update a lesson
 router.patch("/lesson/update-lesson/:lessonId", verifyToken, updateLesson);
// a route with subject param to get all lessons
router.get("/lesson/get-all-lessons", verifyToken, getAllLessons);
// a route with lesson param to delete a lesson
router.delete("/lesson/delete-lesson/:lessonId", verifyToken, deleteLessonByID);
// a route with filename param to delete a file
router.delete("/lesson/delete-file", verifyToken, deletefileByfilename);

router.get('/get-all-lessons-by-subjectId/:subjectType', verifyToken, getLessonsBySubjectType);


module.exports = router;