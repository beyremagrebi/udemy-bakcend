const rm = new (require("../../utils/RouteManager.js"))()
const { createDevis, getAllDevis, getUserDevis } = require("../controllers/devisController.js")
const { upload } = require("../../middlewares/multer.js")
const { uploadPreEnterprise } = require("../../middlewares/storage-limit.js")


//------------------------------------------------------------------------------------------------------------------------------------------POST /api/devis/create-devis
rm.post("/devis/create-devis",  uploadPreEnterprise, upload.single("file"), createDevis)

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-all-devis
rm.get("/devis/get-all-devis", getAllDevis)

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-user-devis/:id
rm.get("/devis/get-user-devis/:id", getUserDevis)

module.exports = rm