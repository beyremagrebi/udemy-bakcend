const router = require("express").Router();
const {createSemester,deleteSemester,getAllSemesters,getOneSemester,updateSemester,getAllSemestresByLevel,updateSemesterLevel} = require("../controllers/resource-management/semester/index");
const verifyToken = require("../middlewares/guardAuth");


router.post("/create-semester",verifyToken,createSemester);
router.get("/all-semesters/:facilityId",verifyToken,getAllSemesters);
router.get("/one-semester/:code",verifyToken,getOneSemester);
router.get("/all-semesters-by-level/:levelId",verifyToken,getAllSemestresByLevel);

router.patch("/update-semester/:code",verifyToken,updateSemester);
router.patch("/update-semester-level/:code",verifyToken,updateSemesterLevel);
router.delete("/delete-semester/:code",verifyToken,deleteSemester);

module.exports = router;
