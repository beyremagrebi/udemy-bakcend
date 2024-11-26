const rm = new (require("../../utils/RouteManager"))()

const { createPayement } = require("../controllers/payementSharedSubject")

rm.post("/create-payement/:sharedSubjectId", createPayement)

module.exports = rm
