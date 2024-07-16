const rm = new (require("../../utils/RouteManager"))()
const { upload } = require("../../middlewares/multer");

const { createSupport, getAllSupports, updateSupport, deleteSupport, getSupportById } = require("../controllers/supportController");

rm.post("/createSupport",  upload.array("fichiers"),createSupport); 
rm.get("/getAllSupports",getAllSupports); 
rm.put("/updateSupport/:id", upload.array("fichiers"),updateSupport); 
rm.delete("/deleteSupport",deleteSupport);
rm.get("/get-support-byid/:id",getSupportById); 

module.exports = rm
