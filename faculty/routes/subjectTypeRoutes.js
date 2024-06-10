const router = require("express").Router();
const controller = require("../controllers/subjectTypeController");

router
    .get("/", /*verifyToken,*/ controller.getAll)
    .post("/", /*verifyToken,*/ controller.create)
    .patch("/:id", /*verifyToken,*/ controller.update)
    .delete("/", /*verifyToken,*/ controller.delete)
    .delete("/all", /*verifyToken,*/ controller.deleteAll);

module.exports = router;
