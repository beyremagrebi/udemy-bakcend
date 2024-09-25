const paginationMiddleware = require("../../middlewares/paginationMiddleware")
const { createChargeType, getAllChargeTypes, getChargeTypeById, updateChargeType, getChargeTypeExistOrNot, deleteChargeType, getAllChargeTypesPagination } = require("../controllers/ChargeConfig/typeCharge")

const rm = new (require("../../utils/RouteManager"))()



// Define the routes
rm.post("/create-charge-type", createChargeType)
rm.get("/get-all-charge-types", getAllChargeTypes)
rm.get("/get-all-charge-types-pagination",paginationMiddleware, getAllChargeTypesPagination)
rm.get("/get-charge-type/:chargeTypeId", getChargeTypeById)
rm.put("/update-charge-type/:chargeTypeId", updateChargeType) 
rm.get("/get-charge-type-exist-or-not/:chargeTypeId", getChargeTypeExistOrNot) 
rm.delete("/delete-charge-type/:chargeTypeId", deleteChargeType)

module.exports = rm



