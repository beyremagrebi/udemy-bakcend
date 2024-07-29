const rm = new (require("../../utils/RouteManager"))()

const { getInvoicesConfigById } = require("../controllers/invoices-config/getInvoicesConfigById")
const { updateInvoicesConfig } = require("../controllers/invoices-config/updateInvoicesConfig")
const { getEmmeteur } = require("../controllers/invoices/getEmeteur.js")
const { verifyToken } = require("../../middlewares/verifyToken.js")


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
rm.get("/get-invoices-config", verifyToken, getInvoicesConfigById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-invoices-config/:invoicesConfigId
rm.patch("/update-invoices-config/:invoicesConfigId", updateInvoicesConfig)

//------------------------------------------------------------------------------------------------------------------------------------3asba

rm.get("/get-Emmeteur",verifyToken, getEmmeteur)

module.exports = rm