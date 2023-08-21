const {addSpecialities} = require('./addSpeciaty')
const {deleteSpecialityById} = require('./deleteSpeciality')
const {getAllSpecialities,getSpecialitieById,getSpecialityByDepartementId} = require('./getSpeciality')
const {updateSpecialityById} = require('./updateSpeciality')

module.exports = {
    addSpecialities,
    deleteSpecialityById,
    getAllSpecialities,
    getSpecialitieById,
    updateSpecialityById,
    getSpecialityByDepartementId
}