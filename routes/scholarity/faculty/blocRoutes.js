const router = require('express').Router();
const { createBloc, getAllBloc, getOneBloc, updateBloc, deleteBloc, getSallesByBloc } = require("../../../controllers/scholarity/faculty/blocController");

const verifyToken = require('../../../middlewares/guardAuth');


router.post("/create-bloc", verifyToken, createBloc);
router.get("/all-blocs/:scholarityConfigId", verifyToken, getAllBloc);
router.get("/salles/:scholarityConfigId/:blocId", verifyToken, getSallesByBloc);
router.get("/get-one-bloc/:blocId", verifyToken, getOneBloc);
router.put("/update-bloc/:id", verifyToken, updateBloc);
router.delete("/delete-bloc/:id", verifyToken, deleteBloc);

module.exports = router;
