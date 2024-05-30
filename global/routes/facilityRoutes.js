const {addFacility,getFacilities,deleteFacility,getFacility,updateFacility, addFacilities} = require('../controllers/facilityController');
const verifyToken = require('../../middlewares/guardAuth');
const route = require('express').Router();

route.post("/addFacility",verifyToken,addFacility);
route.post("/addFacilities",addFacilities);
route.get("/getFacilities/:enterpriseId",getFacilities);
route.get("/getOneFacility/:facilityId",getFacility);
route.patch("/updateFacility/:facilityId",updateFacility);
route.delete("/deleteFacility/:facilityId",deleteFacility);

module.exports = route;


