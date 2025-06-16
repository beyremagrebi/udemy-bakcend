const {
  addOneUser,
  addResponsable,
  addStudentInSpeceficResponsable,
  addOneStudentInSpecificResponsable,
} = require("./addUser");
const {
  deletCommercial,
  deleteUser,
  deletedUserFunction,
} = require("./deleteUser");
const {
  getAllUsers,
  getAllUsersByRole,
  getResponsableByType,
  getUserByRole,
  getUserByRoleStatus,
  getUsers,
  getUsersByRole,
  getStudentsWithoutClasse,
  getStudentsByResponsableId,
  getUsersByClasseId,
  getStudentsWithResponsableAndWithout
} = require("./getAllUsers");
const { getOneUser } = require("./getOneUser");
const {
  changeStatusUser,
  updateUser,
  updateUserMobile,
  updateUserPassword,
  resetPasswordVerification,
  removeResponsableFromUser,
  updateStudentResponsable,
  revokeUser
} = require("./updateUser");

module.exports = {
  changeStatusUser,
  updateUser,
  updateUserPassword,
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
  resetPasswordVerification,
  getStudentsWithoutClasse,
  getStudentsByResponsableId,
  getUsersByClasseId,
  addOneStudentInSpecificResponsable,
  getStudentsWithResponsableAndWithout,
  removeResponsableFromUser,
  updateStudentResponsable,
  revokeUser,
  updateUserMobile
};
