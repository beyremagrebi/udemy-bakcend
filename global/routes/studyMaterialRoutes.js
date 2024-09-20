const rm = new (require("../../utils/RouteManager"))()


const { addStudyMaterial, getAll } = require("../controllers/resource-management/StudyMaterial/addStudyMaterial")
const { upload } = require("../../middlewares/multer")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-levels


rm.get("/Studymaterials", getAll)
// .get("/my", getMy)
rm.post("/AddStudymaterial", upload.array("support"), addStudyMaterial)
// .patch("/:id", upload.single("file"), update)
// .delete("/:id", remove)

module.exports = rm
