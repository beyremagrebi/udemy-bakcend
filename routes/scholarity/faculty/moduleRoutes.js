const { createModule } = require("../../../controllers/scholarity/faculty/moduleController");
const verifyToken = require("../../../middlewares/guardAuth");
const router = require("express").Router();

router.post("/create-module",verifyToken,createModule);

module.exports = router;
