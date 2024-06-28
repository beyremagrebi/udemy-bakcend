const rm = new (require("../../utils/RouteManager"))()

const { getInvoicesConfigById } = require("../controllers/invoices-config/getInvoicesConfigById")
const { updateInvoicesConfig } = require("../controllers/invoices-config/updateInvoicesConfig")


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
rm.get("/get-invoices-config", getInvoicesConfigById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-invoices-config/:invoicesConfigId
rm.patch("/update-invoices-config/:invoicesConfigId", updateInvoicesConfig)

module.exports = rm