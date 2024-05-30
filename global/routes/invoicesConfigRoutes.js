const router = require('express').Router();

const { getInvoicesConfigById } = require('../controllers/invoices-config/getInvoicesConfigById');
const { updateInvoicesConfig } = require('../controllers/invoices-config/updateInvoicesConfig');

const verifyToken = require("../../middlewares/guardAuth.js");


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-invoices-config?invoicesConfigId=<value>&enterpriseId=<value>
router.get('/get-invoices-config', verifyToken, getInvoicesConfigById);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-invoices-config/:invoicesConfigId
router.patch('/update-invoices-config/:invoicesConfigId', verifyToken, updateInvoicesConfig);

module.exports = router;