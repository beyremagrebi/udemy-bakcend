const rm = new (require("../../utils/RouteManager"))()

const { createSalary, getAllSalary, deleteSalary, getSalaryById, updateSalary, updateStatus, getUsers } = require ("../controllers/ChargeConfig/SalaryController")


rm.get("/get-all-salary/:FacilityId",getAllSalary)
rm.post("/create-salary",createSalary)
rm.put("/update-salary/:id",updateSalary)
rm.delete("/delete-salary/:id",deleteSalary)
rm.get("/get-salary-byid/:id",getSalaryById)
rm.put("/update-status/:id",updateStatus)
rm.get("/getUsersroles/:FacilityId",getUsers)
 

module.exports = rm ;