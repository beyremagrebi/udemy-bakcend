const rm = new (require("../../utils/RouteManager"))()


const { createSupport, getAllSupports, updateSupport, deleteSupport } = require("../../controllers/Support/supportController");



rm.post ("/createSupport",createSupport); 
rm.get ("/getAllSupports",getAllSupports); 
rm.update("/getAllupdateSupport",updateSupport); 
rm.delete ("/deleteSupport",deleteSupport); 

