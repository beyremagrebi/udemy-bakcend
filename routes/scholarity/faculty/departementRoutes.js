const route = require("express").Router();

const { createDepartement, getAllDepartement, getOneDepartement, UpdateDepartement, deleteDepartement } = require("../../../controllers/scholarity/faculty/departementController");

const verifyToken = require('../../../middlewares/guardAuth');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department", verifyToken, createDepartement);//updated

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements/:scholarityConfigId", verifyToken, getAllDepartement);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:departementId", verifyToken, getOneDepartement);

//------------------------------------------------------------------------------------------------------------------------------------PUT /api/update-departement/:id
route.put("/update-departement/:id", verifyToken, UpdateDepartement);

route.delete("/delete-departement/:id", verifyToken, deleteDepartement);


module.exports = route;
