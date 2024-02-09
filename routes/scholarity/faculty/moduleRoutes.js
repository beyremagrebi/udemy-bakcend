const { createModule, getAllModules, getOneModule, updateModule, deleteModule } = require("../../../controllers/scholarity/faculty/moduleController");
const verifyToken = require("../../../middlewares/guardAuth");
const router = require("express").Router();

router.post("/create-module", verifyToken, createModule);
router.get("/get-all-modules/:scholarityConfigId", verifyToken, getAllModules);
router.get("/one-module/:id", verifyToken, getOneModule);
router.patch("/update-module/:id", verifyToken, updateModule);
router.delete("/delete-module/:id", verifyToken, deleteModule);

module.exports = router;
