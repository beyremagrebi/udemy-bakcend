const express = require('express');
const router = express.Router();


const verifyToken = require("../../middlewares/guardAuth");
const { addStudyMaterial,getAll} = require('../controllers/resource-management/StudyMaterial/addStudyMaterial');
const { upload } = require("../../utils/multer");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels


  router.get("/Studymaterials", verifyToken, getAll);
    // .get("/my", verifyToken, getMy)
    router.post("/AddStudymaterial", upload.array("support"), verifyToken, addStudyMaterial);
    // .patch("/:id", upload.single("file"), verifyToken, update)
    // .delete("/:id", verifyToken, remove)

module.exports = router;
