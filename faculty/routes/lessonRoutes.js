const express = require("express");
const router = express.Router();
const verifyToken = require("../../middlewares/guardAuth.js");

const {addLesson} = require("../controllers/lesson/addLesson.js");
const {getAllLessons, getLessonsBySubjectType} = require("../controllers/lesson/get-all-lessons.js");
const {deleteLessonByID, deletefileByfilename} = require("../controllers/lesson/deleteLesson.js");
const {updateLesson} = require("../controllers/lesson/updateLesson.js");


// a route with subject param to add a lesson
router.post("/create-lesson", verifyToken, addLesson);
// a route with lessonID param to update a lesson
router.patch("/update-lesson/:lessonId", verifyToken, updateLesson);
// a route with subject param to get all lessons
router.get("/get-all-lessons", verifyToken, getAllLessons);
// a route with lesson param to delete a lesson
router.delete("/delete-lesson/:lessonId", verifyToken, deleteLessonByID);
// a route with filename param to delete a file
router.delete("/delete-file", verifyToken, deletefileByfilename);

router.get('/get-all-lessons-by-subjectId/:subjectType', verifyToken, getLessonsBySubjectType);


module.exports = router;