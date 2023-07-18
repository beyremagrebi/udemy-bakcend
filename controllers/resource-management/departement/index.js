const {createDepartement} = require('./addDepartement')
const {deleteDepartement} = require('./deleteDepartement')
const {getAllDepartments,getOneDepartement} = require('./getDepartements')
const {updateDepartement} = require('./updateDepartement')

module.exports = {
    createDepartement,
    deleteDepartement,
    getAllDepartments,
    getOneDepartement,
    updateDepartement
}