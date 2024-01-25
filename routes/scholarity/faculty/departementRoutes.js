const route = require("express").Router();

const {createDepartement, getAllDepartement, getOneDepartement} = require("../../../controllers/scholarity/departementController");

const verifyToken = require('../../../middlewares/guardAuth');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department/:enterpriseId
route.post("/add-department",verifyToken, createDepartement);//updated

//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
route.get("/all-departements/:facilityId", getAllDepartement);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
route.get("/get-departement/:code", getOneDepartement);


module.exports = route;
