const express = require('express');
const { getEnterpriseSizes } = require('../controllers/fileController');
const route = express.Router();


route.get("/get-files-size-enterprise/:id", getEnterpriseSizes);

module.exports = route;
