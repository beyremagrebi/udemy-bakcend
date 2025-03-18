const rm = new (require("../../utils/RouteManager.js"))()
const { createDevis, getAllDevis, getUserDevis } = require("../controllers/devisController.js")
const { upload } = require("../../middlewares/multer.js")


//------------------------------------------------------------------------------------------------------------------------------------------POST /api/devis/create-devis
rm.post("/devis/create-devis", upload.single("file"), createDevis)

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-all-devis
rm.get("/devis/get-all-devis", getAllDevis)

//------------------------------------------------------------------------------------------------------------------------------------------GET /api/devis/get-user-devis/:id
rm.get("/devis/get-user-devis/:id", getUserDevis)

module.exports = rm