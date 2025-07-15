const RouteManager = require("../../utils/RouteManager")
const rm = new RouteManager()

const { upload } = require("../../middlewares/multer")

const {
  createSupport,
  getAllSupports,
  getSupportById,
  updateSupport,
  deleteSupport,
} = require("../controllers/supportController")
const { uploadPreEnterprise } = require("../../middlewares/storage-limit")

rm.post("/createSupport",  uploadPreEnterprise, upload.array("fichiers"), createSupport)
rm.get("/getAllSupports", getAllSupports)
rm.get("/getSupportById/:id", getSupportById)
rm.put("/updateSupport/:id", updateSupport)
rm.delete("/deleteSupport", deleteSupport)

module.exports = rm
