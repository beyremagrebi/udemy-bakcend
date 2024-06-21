const express = require("express");
const router = express.Router();
const {FileManager} = require("../../utils/fileManager");
const controller = require("../controllers/fileManagerController");

router.post('/create-initial-chunk', FileManager.single('chunk'), controller.createInitialChunk)

router.post('/upload-chunk', FileManager.single('chunk'), controller.uploadChunk)

router.post('/combine-chunks', controller.combineChunks)

router.delete('/delete', controller.deleteChunksOrFile)

router.get('/clean', controller.cleanOrphanFiles)

module.exports = router;