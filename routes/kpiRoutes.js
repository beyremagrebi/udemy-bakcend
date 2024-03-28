const express = require('express');
const kpiController = require("../controllers/KPI/nbEntreprise");

const router = express.Router();

router.get("/get-entreprises-count" , kpiController.getEntreprisesCount )

module.exports = router;