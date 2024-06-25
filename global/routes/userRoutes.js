const express = require("express");
const router = express.Router();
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
  resetPasswordVerification,
  getStudentsWithoutClasse,
  getStudentsByResponsableId,
  getUsersByClasseId,
  addOneStudentInSpecificResponsable,
  getStudentsWithResponsableAndWithout,
  removeResponsableFromUser,
  updateStudentResponsable,
  
} = require("../controllers/user");

const verifyToken = require("../../middlewares/guardAuth");
const { upload } = require("../../utils/multer.js");
const { uploadMemory } = require("../../utils/multer-memory.js");
const { createUsersFromExcel } = require("../controllers/user/addUser.js");


//----------------------------------------------------------------------------------------------------------------------------------POST /api/add-One-user
router.post(
  "/add-One-user",
  verifyToken,
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),

  addOneUser
);  

router.post("/add-one-student-in-specific-responsable/:responsableId",verifyToken,upload.fields([
  {name:"imageUrl",maxCount:1},
  {name:"files",maxCount:15},
]), addOneStudentInSpecificResponsable);
//---------------------------------------add-student-in-specific-responsable
router.post(
  "/add-student-in-specific-responsable/:responsableId",
  verifyToken,
  upload.fields([{name:"student.imageUrl"},{name:"student.files"}]),
  addStudentInSpeceficResponsable
);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
router.post("/add-responsable",
verifyToken,
upload.fields([{name:'responsable.imageUrl',maxCount:1},{name:'responsable.files',maxCount:15},{name:"studentImage"},{name:"student.files"}]),
addResponsable);

// change etat
router.post("/change-status-user/:userId", changeStatusUser);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
router.get("/facility/users/:facilityId", getAllUsers);// changed

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
router.get("/get-user/:id", getOneUser);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
router.get("/get-user-by-role/:facilityId", getUserByRole);// changed
//----------------------------------------------------------------------------------------------------------
router.get("/get-all-users-by-role/:facilityId", getAllUsersByRole);// changed
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
router.get("/get-user-by-role/enAttente/:facilityId", getUserByRoleStatus);//changed

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
router.get("/get-responsable-by-type/:facilityId", getResponsableByType);//changed

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
router.get("/facility/:facilityId/users", getUsers);// changed
// ----------------------------------------------------------------------------------------------------------------

router.get("/get-students-without-classe/:facilityId", getStudentsWithoutClasse);// new

router.get("/get-students/:facilityId/classe/:classeId", getUsersByClasseId);// new

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/enterprises/:enterpriseId/userUpdate/:userId
router.patch(
  "/userUpdate/:userId",
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  updateUser
);

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
router.put("/password/:id", updateUserPassword);

router.put("/create-password/:activation_Token",resetPasswordVerification)

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
router.delete("/facilities/:facilityId/users/:userId",verifyToken, deleteUser); //changed

router.delete("/user/:userId", deletCommercial);

//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES
router.post("/send-invitaion", sendInvitation);
router.post("/accept-invitation", acceptInvitation);
router.post("/reject-invitation", rejectInvitation);
router.get("/invitation/sender/:id", getAllIvitation); // id the sender && to show your all the invitation you send it
router.get("/invitation/receiver/:id", getInvitationsByReceiver);
router.post("/friends/remove", removeFriend);
//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES

router.post("/fcm/store-token", storeFCMToken);
//--------------------------------------------Social media routes
router.patch("/add-post/:userId", addPost);
router.patch("/delete-post/:postId", deletePostInUser);
router.patch("/add-like/:userId", addLike);
router.patch("/delete-like/:postId", deleteLike);
router.patch("/add-comment/:userId", addCommentToUser);
router.patch("/delete-comment/:commentId", deleteComment);
router.patch("/add-post-facility/:facilityId", addPostInFacility);
// Assuming you are using Express.js
router.get("/sender-invitations/:senderId", getInvitationBySender);
router.get("/receiver-invitations/:receiverId", getAllInvitationbyReceiver);
router.get("/get-friends/:userId", getUserFriends);

router.get("/get-user-commercial", getUsersByRole);
// ----------------------------------------------------------------------------------------------------Student routes
router.get("/get-students-by-responsable-id/:responsableId", getStudentsByResponsableId);
router.patch("/change-student-responsable/:student",updateStudentResponsable);
router.patch("/remove-responsable-from-student/:student",removeResponsableFromUser)
router.get("/get-all-students-with-and-without-responsable/:facilityId", getStudentsWithResponsableAndWithout);
router.post(
  "/create-users-from-excel",
  verifyToken,
  uploadMemory.single("file"), 
  createUsersFromExcel
);
module.exports = router;
