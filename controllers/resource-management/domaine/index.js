const createDomaine = require("./addDomaine");
const {getAllDomain,getDomainByCode} = require("./getDomaine");
const {checkDomaineReferences,deleteDomaine,deleteDomaineReferences} = require("./deleteDomaine");
const updateDomain = require("./updateDomaine");



module.exports = {
    createDomaine,
    getAllDomain,
    getDomainByCode,
    checkDomaineReferences,
    deleteDomaine,
    deleteDomaineReferences,
    updateDomain
}