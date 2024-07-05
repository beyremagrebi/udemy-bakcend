const rm = new (require("../../utils/RouteManager"))()

const financierController = require("../controllers/financierController")

rm.post("/create-financier", financierController.createFinancier)

rm.get("/get-financiers", financierController.getFinanciers)
rm.get("/get-financier/:id", financierController.getFinancier)

rm.put("/update-financier/:id", financierController.updateFinancier)
rm.delete("/delete-financier/:id", financierController.deleteFinancier)

module.exports = rm
