const rm = new (require("../../utils/RouteManager"))()
const { FileManager } = require("../../utils/fileManager")
const controller = require("../controllers/fileManagerController")


rm.post("/create-initial-chunk", FileManager.single("chunk"), controller.createInitialChunk)

rm.post("/upload-chunk", FileManager.single("chunk"), controller.uploadChunk)

rm.post("/combine-chunks", controller.combineChunks)

rm.delete("/delete", controller.deleteChunksOrFile)

rm.get("/clean", controller.cleanOrphanFiles)

module.exports = rm