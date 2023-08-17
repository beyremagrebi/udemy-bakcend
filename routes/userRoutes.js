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
  addPostInEnterprise,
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
  addCollaborator,
  addEntrepriseAdmin,
  addOneUser,
  addResponsable,
  addStudentInSpeceficResponsable,
  deletCommercial,
  deleteUser,
  deletedUserFunction,
  getAllUsers,
  getAllUsersByRole,
  getResponsableByType,
  getUserByRole,
  getUserByRoleStatus,
  getUsers,
  getUsersByRole,
  getOneUser,
} = require("../controllers/user/index");
const { upload } = require("../utils/multer");
const User = require("../models/User");
const verifyToken = require("../middlewares/guardAuth.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
router.post("/add-entreprise-admin", addEntrepriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
router.post("/add-users", addCollaborator);

//--------
router.post(
  "/add-One-user",
  upload.fields([
    { name: "imageUrl", maxCount: 1 },
    { name: "files", maxCount: 15 },
  ]),
  addOneUser
);  
//---------------------------------------add-student-in-specific-responsable
router.post(
  "/add-student-in-specific-responsable/:responsableId",
  verifyToken,
  upload.fields([{name:"student.imageUrl",maxCount:1},{name:"student.files",maxCount:15}]),
  addStudentInSpeceficResponsable
);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
router.post("/add-responsable",
verifyToken,
upload.fields([{name:'responsable.imageUrl',maxCount:1},{name:'responsable.files',maxCount:15},{name:"student.imageUrl",maxCount:1},{name:"student.files",maxCount:15}]),
addResponsable);

// change etat
router.post("/change-status-user/:userId", changeStatusUser);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/enterprise/users/:enterpriseId
router.get("/enterprise/users/:enterpriseId", getAllUsers);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user/:id
router.get("/get-user/:id", getOneUser);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/:enterpriseId
router.get("/get-user-by-role/:enterpriseId", getUserByRole);
//----------------------------------------------------------------------------------------------------------
router.get("/get-all-users-by-role/:enterpriseId", getAllUsersByRole);
//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-user-by-role/enAttente/:enterpriseId
router.get("/get-user-by-role/enAttente/:enterpriseId", getUserByRoleStatus);

//----------------------------------------------------------------------------------------------------------------------------------GET /api/get-responsable-by-type/:enterpriseId
router.get("/get-responsable-by-type/:enterpriseId", getResponsableByType);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/entreprise/:id/users
router.get("/entreprise/:id/users", getUsers);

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

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
router.delete("/enterprises/:enterpriseId/users/:userId", deleteUser);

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
router.patch("/add-post-enterprise/:enterpriseId", addPostInEnterprise);
// Assuming you are using Express.js
router.get("/sender-invitations/:senderId", getInvitationBySender);
router.get("/receiver-invitations/:receiverId", getAllInvitationbyReceiver);
router.get("/get-friends/:userId", getUserFriends);

router.get("/get-user-commercial", getUsersByRole);
module.exports = router;
