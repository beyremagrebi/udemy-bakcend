const paginationMiddleware = require("../../../middlewares/paginationMiddleware");
const { createSection, getAllSections, deleteSection, getAllSectionsPagination, getOneSection, updateSection,getSectionsByLevel,getSectionsByParcour } = require("../../controllers/PlansDetude/sectionController");
const rm = new (require("../../../utils/RouteManager"))();

rm.post("/create-section", createSection);
rm.get("/all-sections/:scholarityConfigId", getAllSections);
rm.get("/all-sections-pagination/:scholarityConfigId", paginationMiddleware, getAllSectionsPagination);
rm.get("/get-one-section/:id", getOneSection);
rm.patch("/update-section/:id", updateSection);
rm.delete("/delete-section/:id", deleteSection);
rm.get("/sections-by-level/:levelId", getSectionsByLevel);
rm.get("/sections-by-parcour/:parcourId", getSectionsByParcour);
module.exports = rm;
