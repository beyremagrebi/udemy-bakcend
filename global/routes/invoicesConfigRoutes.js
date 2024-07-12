const rm = new (require("../../utils/RouteManager"))()

const { getInvoicesConfigById } = require("../controllers/invoices-config/getInvoicesConfigById")
const { updateInvoicesConfig } = require("../controllers/invoices-config/updateInvoicesConfig")
<<<<<<< Updated upstream
const { getEmmeteur } = require("../controllers/invoices/Somegets")
=======
const { verifyToken } = require("../../middlewares/verifyToken.js")
>>>>>>> Stashed changes


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
rm.get("/get-invoices-config", verifyToken, getInvoicesConfigById)

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-invoices-config/:invoicesConfigId
rm.patch("/update-invoices-config/:invoicesConfigId", updateInvoicesConfig)

//------------------------------------------------------------------------------------------------------------------------------------3asba

rm.get("/get-Emmeteur", getEmmeteur)

module.exports = rm