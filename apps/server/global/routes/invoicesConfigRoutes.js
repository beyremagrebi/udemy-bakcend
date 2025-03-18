const rm = new (require("../../utils/RouteManager.js"))()

const { getInvoicesConfigById } = require("../controllers/invoices-config/getInvoicesConfigById.js")
const { updateInvoicesConfig } = require("../controllers/invoices-config/updateInvoicesConfig.js")
const { getEmmeteur } = require("../controllers/invoices/getEmeteur.js")


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
rm.get("/get-invoices-config", getInvoicesConfigById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-invoices-config/:invoicesConfigId
rm.patch("/update-invoices-config/:invoicesConfigId", updateInvoicesConfig)

//------------------------------------------------------------------------------------------------------------------------------------3asba
rm.get("/get-Emmeteur", getEmmeteur)

module.exports = rm