const verifyToken = require("../../middlewares/guardAuth");
const { createMeet, deleteMeet, getMeetById, getMeetByName } = require("../controllers/meetController");

const router = require("express").Router();

router.post("/create-meet", verifyToken, createMeet);
router.get("/get-meet/:id", verifyToken, getMeetById);
router.post("/get-meet-by-name", verifyToken, getMeetByName);
router.post("/delete-meet/:id", verifyToken, deleteMeet);


module.exports = router;
