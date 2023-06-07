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
  storeFCMToken
} = require("../controllers/userController");
const { upload } = require("../utils/multer");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
router.post("/add-entreprise-admin", addEntrepriseAdmin);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
router.post("/add-users", addCollaborator);
//---------------------------------------add-student-in-specific-responsable
router.post(
  "/add-student-in-specific-responsable/:responsableId",
  addStudentInSpeceficResponsable
);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-responsable
router.post("/add-responsable", addResponsable);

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
  upload.single("imageUrl"),
  updateUser
);

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/password/:id
router.put("/password/:id", updateUserPassword);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/enterprises/:enterpriseId/users/:userId
router.delete("/enterprises/:enterpriseId/users/:userId", deleteUser);

//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES
router.post("/send-invitaion", sendInvitation);
router.post("/accept-invitation", acceptInvitation);
router.post("/reject-invitation", rejectInvitation);
router.get("/invitation/sender/:id", getAllIvitation); // id the sender && to show your all the invitation you send it
router.get("/invitation/receiver/:id", getInvitationsByReceiver);
router.post("/friends/remove", removeFriend);
//------------------------------------------------------------------------------------------------------------------------------------SOCIAL-MEDIA-ROUTES

router.post("/fcm/store-token", storeFCMToken);

module.exports = router;
