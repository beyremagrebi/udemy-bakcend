const router = require("express").Router();
const controller = require("../../controllers/timetable/planningController");

router
    .get("/", /*verifyToken,*/ controller.getAll)
    .get("/get-by-user", /*verifyToken,*/ controller.getByUser)
    .post("/", /*verifyToken,*/ controller.create)
    .patch("/:id", /*verifyToken,*/ controller.update)
    .delete("/:id", /*verifyToken,*/ controller.delete)
    .delete("/all", /*verifyToken,*/ controller.deleteAll);

module.exports = router;
