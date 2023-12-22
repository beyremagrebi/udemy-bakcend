const verifyToken = require('../middlewares/guardAuth');
const route = require('express').Router();
const { addPeriod } = require("../controllers/resource-management/period/index");

route.post("/add-period", verifyToken,addPeriod);

module.exports = route;
