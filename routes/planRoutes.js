const route = require("express").Router();
const {filtredData,getAllData} = require("../controllers/resource-management/plan/getRequest");


route.get("/global-plain/:facilityId",getAllData);
route.get("/filtred-plain/:levelCode",filtredData);
module.exports = route;
