const rm = new (require("../../utils/RouteManager"))()

const controller = require("../controllers/userController")

const {
  changeStatusUser,
  updateUser,
  updateUserPassword,
  acceptInvitation,
  addCommentToUser,
  addLike,
  addPost,
  addPostInFacility,
  deleteComment,
  deleteLike,
  deletePostInUser,
  getAllInvitationbyReceiver,
  getAllIvitation,
  getInvitationBySender,
  getInvitationsByReceiver,
  getUserFriends,
  rejectInvitation,
  removeFriend,
  sendInvitation,
  storeFCMToken,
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

} = require("../controllers/user")

const { upload } = require("../../middlewares/multer.js")
const { uploadMemory } = require("../../middlewares/multer-memory.js")
const { createUsersFromExcel } = require("../controllers/user/addUser.js")
const { checkInstructorAssociation, checkStudentAssociation } = require("../controllers/user/deleteUser.js")
const { getAllUsersByRolePagination, getResponsableByTypePagination, getStudentsWithResponsableAndWithoutPagination } = require("../controllers/user/getAllUsers.js")
const paginationMiddleware = require("../../middlewares/paginationMiddleware.js");


//----------------------------------------------------------------------------------------------------------------------------------POST /api/add-One-user
rm.post(
  "/add-One-user",
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),

  addOneUser,
)

rm.post("/add-one-student-in-specific-responsable/:responsableId", upload.fields([
  { name: "imageUrl", maxCount: 1 },
  { name: "files", maxCount: 15 },
]), addOneStudentInSpecificResponsable)
//---------------------------------------add-student-in-specific-responsable
rm.post(
  "/add-student-in-specific-responsable/:responsableId",
  upload.fields([{ name: "student.imageUrl" }, { name: "student.files" }]),
  addStudentInSpeceficResponsable,
)
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
rm.post("/add-responsable",
  upload.fields([{ name: "responsable.imageUrl", maxCount: 1 }, {
    name: "responsable.files",
    maxCount: 15,
  }, { name: "studentImage" }, { name: "student.files" }]),
  addResponsable)

// change etat
rm.post("/change-status-user/:userId", changeStatusUser)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
rm.get("/facility/users/:facilityId", getAllUsers)// changed

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
rm.get("/get-user/:id", getOneUser)

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
rm.get("/get-user-by-role/:facilityId", getUserByRole)// changed
//----------------------------------------------------------------------------------------------------------
rm.get("/get-all-users-by-role/:facilityId", getAllUsersByRole)// changed

rm.get("/users-by-role-pagination/:facilityId", paginationMiddleware, getAllUsersByRolePagination);
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
rm.get("/get-user-by-role/enAttente/:facilityId", getUserByRoleStatus)//changed

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
rm.get("/get-responsable-by-type/:facilityId", getResponsableByType)//changed
rm.get("/get-responsable-by-type-pagination/:facilityId", paginationMiddleware,getResponsableByTypePagination);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
rm.get("/facility/:facilityId/users", getUsers)// changed
// ----------------------------------------------------------------------------------------------------------------

rm.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse)// new

rm.get("/get-students/:facilityId/classe/:classeId", getUsersByClasseId)// new

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/enterprises/:enterpriseId/userUpdate/:userId
rm.patch(
  "/userUpdate/:userId",
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  updateUser,
)

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
rm.put("/password/:id", updateUserPassword)


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
rm.delete("/facilities/:facilityId/users/:userId", deleteUser) //changed

rm.delete("/user/:userId", deletCommercial)

//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES
rm.post("/send-invitaion", sendInvitation)
rm.post("/accept-invitation", acceptInvitation)
rm.post("/reject-invitation", rejectInvitation)
rm.get("/invitation/sender/:id", getAllIvitation) // id the sender && to show your all the invitation you send it
rm.get("/invitation/receiver/:id", getInvitationsByReceiver)
rm.post("/friends/remove", removeFriend)
//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES

rm.post("/fcm/store-token", storeFCMToken)
//--------------------------------------------Social media routes
rm.patch("/add-post/:userId", addPost)
rm.patch("/delete-post/:postId", deletePostInUser)
rm.patch("/add-like/:userId", addLike)
rm.patch("/delete-like/:postId", deleteLike)
rm.patch("/add-comment/:userId", addCommentToUser)
rm.patch("/delete-comment/:commentId", deleteComment)
rm.patch("/add-post-facility/:facilityId", addPostInFacility)
// Assuming you are using Express.js
rm.get("/sender-invitations/:senderId", getInvitationBySender)
rm.get("/receiver-invitations/:receiverId", getAllInvitationbyReceiver)
rm.get("/get-friends/:userId", getUserFriends)

rm.get("/get-user-commercial", getUsersByRole)
// ----------------------------------------------------------------------------------------------------Student routes
rm.get("/get-students-by-responsable-id/:responsableId", getStudentsByResponsableId)
rm.patch("/change-student-responsable/:student", updateStudentResponsable)
rm.patch("/remove-responsable-from-student/:student", removeResponsableFromUser)
rm.get("/get-all-students-with-and-without-responsable/:facilityId", getStudentsWithResponsableAndWithout)
rm.get("/students-with-responsable-without/:facilityId", paginationMiddleware, getStudentsWithResponsableAndWithoutPagination);

rm.post(
  "/create-users-from-excel",
  uploadMemory.single("file"),
  createUsersFromExcel,
)
rm.get("/facilities/:facilityId/users/:userId/check-instructor", checkInstructorAssociation)
rm.get("/facilities/:facilityId/users/:userId/check-student", checkStudentAssociation)


// DEBUG ROUTES ----------------------------------------------------------------
rm.put("/update-role", controller.updateRole)

module.exports = rm
