const express = require('express');
const { getEnterpriseSizes, getFileSize } = require('../controllers/fileController');
const route = express.Router();


route.get("/get-files-size-enterprise/:id", getEnterpriseSizes);
route.get("/get-file-size/:fileName", getFileSize);

module.exports = route;
