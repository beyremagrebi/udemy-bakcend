const rm = new (require("../../utils/RouteManager.js"))()

const { getLessonsBySubjectTypePagination } = require("typescript-logics/lycee/controllers/plans-detude");
const paginationMiddleware = require("../../../middlewares/paginationMiddleware");

rm.get("/by-subject-type-pagination/:id", paginationMiddleware, getLessonsBySubjectTypePagination)

module.exports = rm
