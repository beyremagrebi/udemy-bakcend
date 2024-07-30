

const rm = new (require("../../utils/RouteManager"))()

const { getAllExpenses, createExpense, getExpenseById, deleteExpense, updateExpense } = require("../controllers/ChargeConfig/expenseController")


rm.get("/get-All-expenses/:FacilityId",getAllExpenses)
rm.post("/Create-expenses",createExpense)
rm.put("/update-expense/:id", updateExpense);
rm.delete("/delete-expense/:id", deleteExpense);
rm.get("/get-expense/:id", getExpenseById);


module.exports = rm 