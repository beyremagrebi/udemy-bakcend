const express = require('express');
const router = express.Router();

const verifyToken = require("../middlewares/guardAuth.js");

const { getAll, getMy, add, update, updateStatus, remove } = require('../controllers/assignmentController.js');
const { upload } = require("../utils/multer.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

router.get("", verifyToken, getAll)
    .get("/my", verifyToken, getMy)
    .post("", upload.single("file"), verifyToken, add)
    .patch("/:id", upload.single("file"), verifyToken, update)
    .delete("/:id", verifyToken, remove)

module.exports = router;
