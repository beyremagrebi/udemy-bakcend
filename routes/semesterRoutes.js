const router = require("express").Router();
const { createSemester, getAllSemestresByPeriod, deleteSemester, getAllSemesters, getOneSemester, updateSemester, getAllSemestresByLevel, updateSemesterPeriod, checkSemesterReference, deleteSemesterReference } = require("../controllers/resource-management/semester/index");
const verifyToken = require("../middlewares/guardAuth");


router.post("/create-semester", verifyToken, createSemester);
router.get("/all-semesters/:facilityId", verifyToken, getAllSemesters);
router.get("/one-semester/:code", verifyToken, getOneSemester);
router.get("/all-semesters-by-level/:levelCode", verifyToken, getAllSemestresByLevel);
router.get("/all-semester-by-period/:periodCode", verifyToken, getAllSemestresByPeriod);

router.patch("/update-semester/:code", verifyToken, updateSemester);
router.patch("/update-semester-period/:code", verifyToken, updateSemesterPeriod);
router.delete("/delete-semester/:code", verifyToken, deleteSemester);

router.patch("/delete-semester-references/:code", deleteSemesterReference);
router.post("/check-semester-references/:code", checkSemesterReference);

module.exports = router;
