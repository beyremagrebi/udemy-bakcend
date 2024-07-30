const rm = new (require("../../utils/RouteManager"))()

const {
  createChargeConfig,
  getAllChargeConfigs,
  getChargeConfigById,
  updateChargeConfig,
  deleteChargeConfig,
} = require("../controllers/ChargeConfig/updateChargeConfig")

// Define the routes
rm.post("/create-charge-config", createChargeConfig)
rm.get("/get-all-charge-configs", getAllChargeConfigs)
rm.get("/get-charge-config/:chargeConfigId", getChargeConfigById)
rm.put("/update-charge-config/:chargeConfigId", updateChargeConfig)
rm.delete("/delete-charge-config/:chargeConfigId", deleteChargeConfig)

module.exports = rm



