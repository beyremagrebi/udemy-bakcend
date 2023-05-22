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
} = require("../controllers/userController");
const { upload } = require("../utils/multer");

router.post("/add-entreprise-admin", addEntrepriseAdmin);
//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
router.post("/add-users", addCollaborator);

// --------------------------------------------------------------------------------------------------------------------------------------get request
// get all users
router.get("/enterprise/users/:enterpriseId", getAllUsers);
// get one user
router.get("/get-user/:id", getOneUser);
// router.get("/users/:userId", getUserById);
// get users by role
router.get("/get-user-by-role/:enterpriseId", getUserByRole);
// get user by role and the status : enAttente
router.get("/get-user-by-role/enAttente/:enterpriseId", getUserByRoleStatus);
// get users by pagination
router.get("/entreprise/:id/users", getUsers); // /:id === entrepriseId

// update user

router.patch(
  "/enterprises/:enterpriseId/userUpdate/:userId",
  upload.single("file"),
  updateUser
);

// update user password
router.put("/password/:id", updateUserPassword);

// delete user

router.delete("/enterprises/:enterpriseId/users/:userId", deleteUser); // :id => userId

// ----------------------------------Social media-----------------------------------------------------
router.post("/send-invitaion", sendInvitation);
router.post("/accept-invitation", acceptInvitation);
router.post("/reject-invitation", rejectInvitation);
router.get("/invitation/sender/:id", getAllIvitation); // id the sender && to show your all the invitation you send it
router.get("/invitation/receiver/:id", getInvitationsByReceiver);
router.post("/friends/remove", removeFriend);
module.exports = router;
