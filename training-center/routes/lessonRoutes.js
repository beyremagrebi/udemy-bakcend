const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/lessonController.js")

const { verifyToken } = require("../../middlewares/verifyToken.js");
const router = require("express").Router();

// Defining the routes for adding a new lesson
rm.post("/create-lesson", controller.createLesson)
// Defining the routes for getting all lessons
rm.get("/get-all-lessons", controller.getAllLessons)
// Defining the routes for getting lesson by id
rm.get("/get-lesson/:id", controller.getOneLesson)
// Defining the routes for updating lesson by id
rm.patch("/update-lesson/:id", controller.updateLesson)
rm.patch("/lock-unlock-lesson/:id", controller.lockUnlockLesson)
// Defining the routes for deleting lesson by id
rm.delete("/delete-lesson/:id", controller.deleteLesson)
// Defining the routes 
rm.delete("/delete-files-from-lesson/:id", controller.deleteFilesOfLesson)
rm.put('/update-study-material', controller.updateStudyMaterial)

module.exports = rm
