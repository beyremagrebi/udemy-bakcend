const express = require('express');
const router = express.Router();

const verifyToken = require("../../middlewares/guardAuth.js");

const { getAll, getMy, add, update, updateStatus, updateEvaluation, remove } = require('../controllers/userDocumentController');
const { upload } = require("../../utils/multer");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

router.patch('/update-status/:id', updateStatus);
router.patch('/update-evaluation/:id', updateEvaluation);

router.get("", verifyToken, getAll)
    .get("/my", verifyToken, getMy)
    .post("", upload.single("file"), verifyToken, add)
    .patch("/:id", upload.single("file"), verifyToken, update)
    .delete("/:id", verifyToken, remove)

module.exports = router;
