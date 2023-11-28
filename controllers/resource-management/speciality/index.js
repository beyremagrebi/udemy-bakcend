const {addSpecialities} = require('./addSpeciaty')
const {deleteSpecialityById,checkSpecialityReferences,deleteSpecailityReferences} = require('./deleteSpeciality')
const {getAllSpecialities,getSpecialitieById,getSpecialityByDepartementId,getSpecialitiesWithPagination} = require('./getSpeciality')
const {updateSpecialityById,updateSpecialityDepartement} = require('./updateSpeciality')

module.exports = {
    addSpecialities,
    getSpecialitiesWithPagination,
    deleteSpecialityById,
    getAllSpecialities,
    getSpecialitieById,
    updateSpecialityById,
    getSpecialityByDepartementId,
    checkSpecialityReferences,
    deleteSpecailityReferences,
    updateSpecialityDepartement
}