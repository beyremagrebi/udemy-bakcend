const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware");
const { createReleverDeNote, deleteReleverDeNote,calculeMoyenneGenerale, getReleverDeNoteByUser, getReleverDeNoteByParcour, getAllReleverDeNotes, getOneReleverDeNote, updateReleverDeNote, getAllReleverDeNotesPagination } = require("../controllers/releverDeNoteController");

rm.post("/create-relever-de-note", createReleverDeNote);
rm.get("/get-all-relever-de-note/:scholarityConfigId", getAllReleverDeNotes);
rm.get("/get-all-relever-de-note-pagination/:scholarityConfigId",paginationMiddleware, getAllReleverDeNotesPagination);
rm.get("/get-one-relever-de-note/:id", getOneReleverDeNote);
rm.get("/get-relever-note-by-parcour/:parcourId", getReleverDeNoteByParcour);
rm.get("/get-relever-by-user", getReleverDeNoteByUser);
rm.patch("/update-relever-de-note/:id", updateReleverDeNote);
rm.delete("/delete-relever-de-note/:id", deleteReleverDeNote);
rm.get("/get-moyenne-general",calculeMoyenneGenerale);

module.exports = rm;

