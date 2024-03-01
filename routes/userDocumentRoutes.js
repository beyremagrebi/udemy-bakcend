const express = require('express');
const router = express.Router();

const verifyToken = require("../middlewares/guardAuth.js");

const {getAll, getMy, add, update, remove} = require('../controllers/userDocumentController');
const {userDocumentUpload} = require("../utils/multer");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

router.get("", verifyToken, getAll)
    .get("/my", verifyToken, getMy)
    .post("", userDocumentUpload.single("file"), verifyToken, add)
    .patch("/:id", userDocumentUpload.single("file"), verifyToken, update)
    .delete("/:id", verifyToken, remove)

module.exports = router;
