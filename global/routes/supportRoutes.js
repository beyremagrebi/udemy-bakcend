const rm = new (require("../../utils/RouteManager"))()
const { upload } = require("../../middlewares/multer");

const { createSupport, getAllSupports, updateSupport, deleteSupport } = require("../controllers/supportController");

rm.post("/createSupport",  upload.array("fichiers"),createSupport); 
rm.get("/getAllSupports",getAllSupports); 
// rm.update("/updateSupport",updateSupport); 
rm.delete("/deleteSupport",deleteSupport); 

module.exports = rm
