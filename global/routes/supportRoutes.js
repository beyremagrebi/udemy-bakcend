// const rm = new (require("../../utils/RouteManager"))()
const express = require("express");
const router = express.Router();
const { upload } = require("../../middlewares/multer");

const { createSupport, getAllSupports, getSupportById, updateSupport, deleteSupport } = require("../controllers/supportController");

router.post("/createSupport",  upload.array("fichiers"),createSupport); 
router.get("/getAllSupports",getAllSupports); 
router.get("/getSupportById/:id",getSupportById); 
router.put("/updateSupport/:id",updateSupport); 
router.delete("/deleteSupport",deleteSupport); 


module.exports = router
