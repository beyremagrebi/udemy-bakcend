const express = require("express");
const router = express.Router();
const {FileManager} = require("../../utils/fileManager");
const controller = require("../controllers/fileManagerController");
const verifyToken = require("../../middlewares/guardAuth");

router.post('/create-initial-chunk', verifyToken, FileManager.single('chunk'), controller.createInitialChunk)

router.post('/upload-chunk', verifyToken, FileManager.single('chunk'), controller.uploadChunk)

router.post('/combine-chunks', verifyToken, controller.combineChunks)

router.delete('/delete', verifyToken, controller.deleteChunksOrFile)

router.get('/clean', controller.cleanOrphanFiles)

module.exports = router;