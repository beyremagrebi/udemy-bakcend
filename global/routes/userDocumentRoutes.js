const rm = new (require("../../utils/RouteManager"))()

const {
  getAll,
  getMy,
  add,
  update,
  updateStatus,
  updateEvaluation,
  remove,
} = require("../controllers/userDocumentController")
const { upload } = require("../../middlewares/multer")

rm.get("", getAll)
rm.get("/my", getMy)
rm.post("", upload.single("file"), add)
rm.patch("/:id", upload.single("file"), update)
rm.patch("/update-status/:id", updateStatus)
rm.patch("/update-evaluation/:id", updateEvaluation)

rm.delete("/:id", remove)

module.exports = rm
