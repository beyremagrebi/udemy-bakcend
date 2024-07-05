const rm = new (require("../../utils/RouteManager"))()


const controller = require("../controllers/assignmentController.js")
const { upload } = require("../../middlewares/multer.js")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels

rm.get("", controller.getAll)
rm.get("/by-id/:id", controller.getById)
rm.get("/my", controller.getMy)
rm.post("", upload.single("file"), controller.add)
rm.patch("/:id", upload.single("file"), controller.update)
rm.delete("/:id", controller.remove)

module.exports = rm
