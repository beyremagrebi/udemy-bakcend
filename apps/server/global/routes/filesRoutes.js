const rm = new (require("../../utils/RouteManager"))()

const { getEnterpriseSizes, getFileSize } = require("../controllers/fileController")

rm.get("/get-files-size-enterprise/:id", getEnterpriseSizes)
rm.get("/get-file-size/:fileName", getFileSize)

module.exports = rm
