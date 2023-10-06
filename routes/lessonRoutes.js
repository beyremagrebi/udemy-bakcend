const express = require("express");
const router = express.Router();
const { upload } = require("../utils/multer.js");
const verifyToken = require("../middlewares/guardAuth.js");

const {addLesson} =  require("../controllers/resource-management/lesson/addLesson.js");


// a route with subject param to add a lesson
router.post("/add-lesson", verifyToken, upload.array("support"), addLesson);

module.exports = router;