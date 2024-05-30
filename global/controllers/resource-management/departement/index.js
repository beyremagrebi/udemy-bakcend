const {createDepartement} = require('./addDepartement')
const {deleteDepartement,checkDepartementReferences,deleteDepartementReferences} = require('./deleteDepartement')
const {getAllDepartments,getOneDepartement,getAllDepartementsWithPagination} = require('./getDepartements')
const {updateDepartement,updateDepartementDomaine} = require('./updateDepartement')

module.exports = {
    createDepartement,
    deleteDepartement,
    getAllDepartments,
    getOneDepartement,
    updateDepartement,
    checkDepartementReferences,
    deleteDepartementReferences,
    getAllDepartementsWithPagination,
    updateDepartementDomaine
}