const {createSalle} = require('./addSalle')
const {deleteClasseFromSalle,deleteSalle} = require('./deleteSalle')
const {getAllSallesByDepartement,getOneSalle} = require('./getSalles')
const {updateSalle} = require('./updateSalle')

module.exports = {
    createSalle,
    deleteClasseFromSalle,
    deleteSalle,
    getAllSallesByDepartement,
    getOneSalle,
    updateSalle
}