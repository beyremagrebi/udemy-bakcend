const rm = new (require("../../utils/RouteManager"))(false)
const {saveOrCheckDeviceInfo} = require('../controllers/deviceInfoController')

rm.post("/save-or-check-device-match",saveOrCheckDeviceInfo);
module.exports = rm
