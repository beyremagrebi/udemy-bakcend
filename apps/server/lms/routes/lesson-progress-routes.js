const { startFileLesson, endFileLesson } = require("../controller/lesson-progress-controller");

const rm = new (require("../../utils/RouteManager"))()

rm.post('/start-file/:lessonId',startFileLesson )
rm.post('/end-file/:lessonId',endFileLesson )
module.exports = rm;