const verifyToken = require("../../middlewares/guardAuth");
const router = require("express").Router();
const controller = require("../controllers/teachingController");

router
    .get("/", /*verifyToken,*/ controller.getAll)
    .get("/by-id/:id", /*verifyToken,*/ controller.getById)
    .post("/", /*verifyToken,*/ controller.create)
    .patch("/", /*verifyToken,*/ controller.update)
    .delete("/:id", /*verifyToken,*/ controller.delete)
    .delete("/all", /*verifyToken,*/ controller.deleteAll);

module.exports = router;
