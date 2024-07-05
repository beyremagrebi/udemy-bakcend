const rm = new (require("../../utils/RouteManager"))()
const {
  addInstructorsToClasse,
  addSalleInClasse,
  getClasseById,
  addSubjectsToClasse,
  deleteClasseById,
  getClassesByFacilityId,
  getClassesBySearch,
  updateClasse,
  getClassesByLevel,
  addDepartementToClasse,
  addLevelToClasse,
  addSpecialityToClasse,
  addStudentsToClasse,
  getClassesByPagination,
  updateClasseSemester,
} = require("../controllers/resource-management/classe/index")

const { createClasses } = require("../controllers/resource-management/classe/addClasse")

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-classes
rm.post("/add-classes", createClasses)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-classes
rm.get("/get-facility-classes/:facilityId", getClassesByFacilityId)
// --------------------------------------------------------------------
rm.get("/get-classes-by-pagination/:facilityId", getClassesByPagination)

rm.get("/get-classe-by-id/:code", getClasseById)
//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-classe/:classId
rm.patch("/update-classe/:code", updateClasse)
// ---------------------------------------------------------------------------------------------------
rm.patch("/add-departement-to-classe/:classeId", addDepartementToClasse)
// ---------------------------------------------------------------------------------------------------
rm.patch("/add-level-to-classe/:classeId", addLevelToClasse)
// ---------------------------------------------------------------------------------------------------
rm.patch("/add-speciality-to-classe/:classeId", addSpecialityToClasse)
// ---------------------------------------------------------------------------------------------------
rm.patch("/add-students-to-classe/:code", addStudentsToClasse)

rm.patch("/update-classe-semester/:code", updateClasseSemester)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-classes-by-recherche/:enterpriseId/:salleId
rm.get("/get-classes-by-recherche/:departementId/:salleId", getClassesBySearch) // TODO

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-matiers-to-classe/:classId
rm.patch("/add-subjects-to-classe/:classeId", addSubjectsToClasse)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-instructors-to-classe/:classId
rm.patch("/add-instructors-to-classe/:classeId", addInstructorsToClasse)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe/:classeId
rm.delete("/delete-classe/:code", deleteClasseById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/add-salle-to-class/:classeId
rm.patch("/add-salle-to-class/:classeId", addSalleInClasse)


rm.get("/get-levles-classes/:level", getClassesByLevel)

module.exports = rm
