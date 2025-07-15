const rm = new (require("../../utils/RouteManager"))()


const controller = require("../controllers/assignmentController.js")
const { upload } = require("../../middlewares/multer.js")
const { uploadPreEnterprise } = require("../../middlewares/storage-limit.js")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

rm.get("", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.get("/my", controller.getMy)
rm.post("",  uploadPreEnterprise, upload.single("file"), controller.add)
rm.patch("/:id",   uploadPreEnterprise,upload.single("file"), controller.update)
rm.delete("/:id", controller.remove)

module.exports = rm
