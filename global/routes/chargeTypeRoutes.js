const { createChargeType, getAllChargeTypes, getChargeTypeById, updateChargeType, deleteChargeType } = require("../controllers/ChargeConfig/typeCharge")

const rm = new (require("../../utils/RouteManager"))()



// Define the routes
rm.post("/create-charge-config", createChargeType)
rm.get("/get-all-charge-configs", getAllChargeTypes)
rm.get("/get-charge-config/:chargeTypeId", getChargeTypeById)
rm.put("/update-charge-config/:chargeTypeId", updateChargeType)
rm.delete("/delete-charge-config/:chargeTypeId", deleteChargeType)

module.exports = rm



