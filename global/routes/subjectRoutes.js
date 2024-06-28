const rm = new (require("../../utils/RouteManager"))()

const {
  addinstructorsToSubject,
  deleteSubjectById,
  getFacilitySubjects,
  getSubjectById,
  updateSubject,
  getUsersSubjects,
  getSubjectsWithPagination,
  updateSubjectSemester,
} = require("../controllers/resource-management/subject/index")

const { createSubjectss } = require("../controllers/resource-management/subject/addSubject")
const { getAllSubjects } = require("../controllers/resource-management/subject/getSubject")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
rm.post("/add-subjects", createSubjectss)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-subjects
rm.get("/get-all-subjects", getAllSubjects)
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-subject
// rm.post("/add-subjects/:moduleId", addSubjects);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-subject-by-id/:subjectId
rm.get("/get-subject-by-id/:subjectId", getSubjectById)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-subjects/:enterpriseId
rm.get("/get-facility-subjects/:facilityId", getFacilitySubjects)
rm.get("/get-subjects-with-pagination/:facilityId", getSubjectsWithPagination)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-subject/:subjectId
rm.patch("/update-subject/:code", updateSubject)
rm.patch("/update-subject-semester/:code", updateSubjectSemester)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-subject/:subjectId
rm.patch("/add-instructors-to-subject/:subjectId", addinstructorsToSubject)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-subject/:subjectId
rm.delete("/delete-subject/:code", deleteSubjectById)

//---------------
rm.get("/get-users-subjects/:facilityId", getUsersSubjects)

module.exports = rm
