const rm = new (require("../../utils/RouteManager"))()

const paginationMiddleware = require("../../middlewares/paginationMiddleware")
const { createSalary, getAllSalary, deleteSalary, getSalaryById, updateSalary, updateStatus, getUsers, getAllSalaryPagination, getUserSalaryDetails, updatePaymentDetails } = require ("../controllers/ChargeConfig/SalaryController")


rm.get("/get-all-salary/:FacilityId",getAllSalary)
rm.get("/get-all-salary-pagination/:FacilityId",paginationMiddleware, getAllSalaryPagination)
rm.post("/create-salary",createSalary)
rm.put("/update-salary/:id",updateSalary)
rm.delete("/delete-salary/:id",deleteSalary)
rm.get("/get-salary-by-id/:id",getSalaryById)
rm.put("/update-salary-statut/:id",updateStatus)
rm.get("/get-users-by-role/:FacilityId",getUsers)
rm.get("/get-user-salary-details/:id", getUserSalaryDetails);
rm.put("/update-payment/:id", updatePaymentDetails);


module.exports = rm ;
