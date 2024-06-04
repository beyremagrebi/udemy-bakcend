const verifyToken = require("../../middlewares/guardAuth");
const router = require("express").Router();
const controller = require("../controllers/subjectInstructorController");

router
    .get("/", /*verifyToken,*/ controller.getAll)
    .post("/", /*verifyToken,*/ controller.create)
    .patch("/", /*verifyToken,*/ controller.update)
    .delete("/", /*verifyToken,*/ controller.delete)
    .delete("/all", /*verifyToken,*/ controller.deleteAll);

module.exports = router;
