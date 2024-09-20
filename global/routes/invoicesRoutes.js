const rm = new (require("../../utils/RouteManager"))()

const createFacture = require("../controllers/invoices/createFacture")
const createDevis = require("../controllers/invoices/createDevis")
const { getFactureById, getFacturesByEnterpriseId } = require("../controllers/invoices/getFacture")
const { getDevisById, getDevisByEnterpriseId } = require("../controllers/invoices/getDevis")
const { preInscToInsc } = require("../controllers/invoices/preInscToInsc.js")

// POST /api/create-facture?type=<facture|insc|pre-insc>
rm.post("/create-facture", createFacture)

// GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
rm.get("/get-facture-by-id/:id", getFactureById)

// GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
rm.get("/get-facture-by-enterprise-id/:id", getFacturesByEnterpriseId)

// GET /api/pre-inscription-to-inscription/:id
rm.post("/pre-inscription-to-inscription/:id", preInscToInsc)

// POST /api/create-devis
rm.post("/create-devis", createDevis)

// GET /api/get-devis-by-id/:id?resType=<pdf|json>
rm.get("/get-devis-by-id/:id", getDevisById)

// GET /api/get-devis-by-enterprise-id/:id
rm.get("/get-devis-by-enterprise-id/:id", getDevisByEnterpriseId)


module.exports = rm