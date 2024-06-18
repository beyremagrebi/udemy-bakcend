const verifyToken = require("../../../middlewares/guardAuth");
const router = require("express").Router();
const controller = require("../../controllers/timetable/sessionController");

router
    .get("/", /*verifyToken,*/ controller.getAll)
    .get("/get-by-timetable", /*verifyToken,*/ controller.getByTimetable)
    .get("/get-by-instructor", /*verifyToken,*/ controller.getByInstructor)
    .post("/", /*verifyToken,*/ controller.create)
    .patch("/", /*verifyToken,*/ controller.update)
    .delete("/", /*verifyToken,*/ controller.delete)
    .delete("/all", /*verifyToken,*/ controller.deleteAll);

module.exports = router;
