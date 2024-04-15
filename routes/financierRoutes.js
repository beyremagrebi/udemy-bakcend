const express = require("express");
const financierRouter = express.Router();
const financierController = require("../controllers/financierController");
const verifyToken = require("../middlewares/guardAuth.js");

financierRouter.post("/create-financier", verifyToken, financierController.createFinancier);
financierRouter.get("/get-financiers", financierController.getFinanciers);
financierRouter.get("/get-financier/:id", financierController.getFinancier);
financierRouter.put("/update-financier/:id", financierController.updateFinancier);
financierRouter.delete("/delete-financier/:id", financierController.deleteFinancier);

module.exports = financierRouter;
