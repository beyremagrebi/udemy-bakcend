const express = require("express");
const router = express.Router();
const {
  addUser,
  getAllUsers,
  getOneUser,
  getUserByRole,
  getUsers,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-user
router.post("/add-entreprise-admin", addUser);
router.post("/add-admin", addUser);
router.post("/add-editor", addUser);
router.post("/add-viewer", addUser);
router.post("/add-formateur", addUser);
router.post("/add-student", addUser);

// --------------------------------------------------------------------------------------------------------------------------------------get request
// get all users
router.get("/enterprise/users/:enterpriseId", getAllUsers);
// get one user
router.get("/get-user/:id", getOneUser);
// router.get("/users/:userId", getUserById);
// get users by role
router.get("/get-user-by-role/:enterpriseId", getUserByRole);
// get users by pagination
router.get("/entreprise/:id/users", getUsers); // /:id === entrepriseId

// update user

router.patch("/enterprises/:enterpriseId/userUpdate/:userId", updateUser);

// delete user

router.delete("/enterprises/:enterpriseId/users/:userId", deleteUser); // :id => userId

module.exports = router;
