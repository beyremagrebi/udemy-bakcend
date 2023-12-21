const {
  addOneUser,
  addResponsable,
  addStudentInSpeceficResponsable,
  addOneStudentInSpecificResponsable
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
} = require("./microSM");
const {
  changeStatusUser,
  updateUser,
  updateUserPassword,
  resetPasswordVerification
} = require("./updateUser");

module.exports = {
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
  getStudentsWithResponsableAndWithout
};
