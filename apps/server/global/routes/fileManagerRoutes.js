const rm = new (require("../../utils/RouteManager"))()
const { uploadPreEnterprise } = require("../../middlewares/storage-limit")
const { FileManager } = require("../../utils/fileManager")
const controller = require("../controllers/fileManagerController")


rm.post("/create-initial-chunk",  uploadPreEnterprise, FileManager.single("chunk"), controller.createInitialChunk)

rm.post("/upload-chunk",  uploadPreEnterprise, FileManager.single("chunk"), controller.uploadChunk)

rm.post("/combine-chunks", controller.combineChunks)

rm.delete("/delete", controller.deleteChunksOrFile)

rm.get("/clean", controller.cleanOrphanFiles)

rm.get("/file-preview/:enterpriseId/:filename", controller.getConvertedFiles);

module.exports = rm