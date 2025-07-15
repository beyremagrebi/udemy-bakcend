const rm = new (require("../../utils/RouteManager.js"))()

const {
  changeStatusUser,
  updateUser,
  updateUserPassword,
  addOneUser,
  addResponsable,
  addStudentInSpeceficResponsable,
  deletCommercial,
  deleteUser,
  getAllUsers,
  getAllUsersByRole,
  getResponsableByType,
  getUserByRole,
  getUserByRoleStatus,
  getUsers,
  getUsersByRole,
  getOneUser,
  getStudentsWithoutClasse,
  getStudentsByResponsableId,
  getUsersByClasseId,
  addOneStudentInSpecificResponsable,
  getStudentsWithResponsableAndWithout,
  removeResponsableFromUser,
  updateStudentResponsable,
  revokeUser,
} = require("../controllers/user/index.js")

const { upload } = require("../../middlewares/multer.js")
const { uploadMemory } = require("../../middlewares/multer-memory.js")
const { createUsersFromExcel, updateStudentsResponsable } = require("../controllers/user/addUser.js")
const {
  checkInstructorAssociation,
  checkStudentAssociation,
} = require("../controllers/user/deleteUser.js")

const {
  getAllUsersByRolePagination,
  getResponsableByTypePagination,
  getStudentsWithResponsableAndWithoutPagination,
  getUsersByRolePagination,
  getInstructorByTypesPagination,
  getRoleByUser,
  getAllUsersByFacilityPagination,
  getStudentsByResponsableId2
} = require("../controllers/user/getAllUsers.js")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js")


const controller = require("../controllers/user/userController.js")
const { revokeAllUsers, updateUserMobile } = require("../controllers/user/updateUser.js")
const { uploadPreEnterprise } = require("../../middlewares/storage-limit.js")

//----------------------------------------------------------------------------------------------------------------------------------POST /api/add-One-user
rm.post(
  "/add-One-user",
  uploadPreEnterprise,
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),

  addOneUser
)

rm.post(
  "/add-one-student-in-specific-responsable/:responsableId",
    uploadPreEnterprise,
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  addOneStudentInSpecificResponsable
)
//---------------------------------------add-student-in-specific-responsable
rm.post(
  "/add-student-in-specific-responsable/:responsableId",
    uploadPreEnterprise,
  upload.fields([{ name: "student.imageUrl" }, { name: "student.files" }]),
  addStudentInSpeceficResponsable
)
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
rm.post(
  "/add-responsable",
    uploadPreEnterprise,
  upload.fields([
    { name: "responsable.imageUrl", maxCount: 1 },
    {
      name: "responsable.files",
      maxCount: 15,
    },
    { name: "studentImage" },
    { name: "student.files" },
  ]),
  addResponsable
)

// change etat
rm.post("/change-status-user/:userId", changeStatusUser)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
rm.get("/facility/users/:facilityId", getAllUsers) // changed

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
rm.get("/get-user/:id", getOneUser)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
rm.get("/get-user-by-role/:facilityId", getUserByRole) // changed
//----------------------------------------------------------------------------------------------------------
rm.get("/get-all-users-by-role/:facilityId", getAllUsersByRole) // changed

rm.get(
  "/users-by-role-pagination/:facilityId",
  paginationMiddleware,
  getAllUsersByRolePagination
)

rm.get(
  "/users-by-Facility-pagination/:facilityId",
  paginationMiddleware,
  getAllUsersByFacilityPagination
)


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
rm.get("/get-user-by-role/enAttente/:facilityId", getUserByRoleStatus) //changed

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
rm.get("/get-responsable-by-type/:facilityId", getResponsableByType) //changed
rm.get(
  "/get-responsable-by-type-pagination/:facilityId",
  paginationMiddleware,
  getResponsableByTypePagination
)
// ----------------------------------------------------------------------------------------------------------------------------------GET /api/get-instructor-by-type/:facilityId
rm.get(
  "/get-instructor-by-type-pagination/:facilityId",
  paginationMiddleware,
  getInstructorByTypesPagination
)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
rm.get("/facility/:facilityId/users", getUsers) // changed
// ----------------------------------------------------------------------------------------------------------------

rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse) // new

rm.get("/get-students/:facilityId/classe/:classeId", getUsersByClasseId) // new

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/enterprises/:enterpriseId/userUpdate/:userId
rm.patch(
  "/userUpdate/:userId",
    uploadPreEnterprise,
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  updateUser
)
rm.patch(
  "/update-profile/:userId",
    uploadPreEnterprise,
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  updateUserMobile,
)

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
rm.put("/password/:id", updateUserPassword)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
rm.delete("/facilities/:facilityId/users/:userId", deleteUser) //changed

rm.delete("/user/:userId", deletCommercial)

rm.get("/get-user-commercial", getUsersByRole)
rm.get(
  "/get-user-commercial-pagination",
  paginationMiddleware,
  getUsersByRolePagination
)
// ----------------------------------------------------------------------------------------------------Student routes
rm.get(
  "/get-students-by-responsable-id/:responsableId",
  getStudentsByResponsableId
)
rm.patch("/change-student-responsable/:student", updateStudentResponsable)
rm.patch("/remove-responsable-from-student/:student", removeResponsableFromUser)
rm.get(
  "/get-all-students-with-and-without-responsable/:facilityId",
  getStudentsWithResponsableAndWithout
)
rm.get(
  "/students-with-responsable-without/:facilityId",
  paginationMiddleware,
  getStudentsWithResponsableAndWithoutPagination
)

rm.post(
  "/create-users-from-excel",
    uploadPreEnterprise,
  uploadMemory.single("file"),
  createUsersFromExcel
)
rm.get(
  "/facilities/:facilityId/users/:userId/check-instructor",
  checkInstructorAssociation
)
rm.get(
  "/facilities/:facilityId/users/:userId/check-student",
  checkStudentAssociation
)

rm.patch("/revoke-user", revokeUser)
rm.patch("/revoke-all-users", revokeAllUsers)


rm.patch("/update-student-responsable", updateStudentsResponsable)

rm.post("/swap-account", controller.swapAccount)
rm.get("/users/by-id", controller.getById)

rm.get("/getRoleByUser/id", getRoleByUser)
rm.get("/get-students-by-responsable/:responsableId", getStudentsByResponsableId2)

module.exports = rm
