const { startFileReading, endFileReading } = require("../controller/lesson-progress-controller");


const rm = new (require("../../utils/RouteManager"))()

rm.post('/start-file/:lessonId/:filename',startFileReading )
rm.post('/end-file/:lessonId/:filename',endFileReading )
module.exports = rm;