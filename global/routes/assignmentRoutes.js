const express = require('express');
const router = express.Router();

const verifyToken = require("../../middlewares/guardAuth.js");

const controller = require('../controllers/assignmentController.js');
const { upload } = require("../../utils/multer.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

router.get("", verifyToken, controller.getAll)
    .get("/by-id/:id", controller.getById)
    .get("/my", verifyToken, controller.getMy)
    .post("", upload.single("file"), verifyToken, controller.add)
    .patch("/:id", upload.single("file"), verifyToken, controller.update)
    .delete("/:id", verifyToken, controller.remove)

module.exports = router;
