const { addCourseLms, updateCourseLms, deleteCourseLms, getCourseLmsByClass, getAllCoursesLms } = require("../controller/course-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.post("/add-course", addCourseLms)
rm.put("/update-course/:courseId", updateCourseLms)
rm.get("/get-by-classe/:classId",getCourseLmsByClass )
rm.get("/get-all-courses", getAllCoursesLms);
rm.delete("/delete-course/:courseId", deleteCourseLms)
module.exports = rm;