const express = require("express");
const router = express.Router();
const {
  addEntrepriseAdmin,
  getAllUsers,
  getOneUser,
  getUserByRole,
  getUsers,
  updateUser,
  deleteUser,
  addCollaborator,
  acceptInvitation,
  rejectInvitation,
  sendInvitation,
  getAllIvitation,
  getInvitationsByReceiver,
  removeFriend,
  updateUserPassword,
  getUserByRoleStatus,
  addResponsable,
  getAllUsersByRole,
  addStudentInSpeceficResponsable,
  getResponsableByType,
  storeFCMToken,
  addPost,
  deletePostInUser,
  addLike,
  deleteLike,
  addCommentToUser,
  deleteComment,
  getInvitationBySender,
  getAllInvitationbyReceiver,
  addPostInEnterprise,
  getUserFriends,
  changeStatusUser,
  sendMailToUser,
  getUsersByRole,
  addOneUser,
  deletCommercial,
} = require("../controllers/userController");
const { upload } = require("../utils/multer");
const User = require("../models/User");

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
  addStudentInSpeceficResponsable
);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
router.post("/add-responsable", addResponsable);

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
  "/enterprises/:enterpriseId/userUpdate/:userId",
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

router.get("/send-mail/:userId", sendMailToUser);
router.get("/get-user-commercial", getUsersByRole);
module.exports = router;
