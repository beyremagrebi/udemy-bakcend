const {addLevels} = require('./addLevel')
const {deleteLevelById,checkLevelReferences,deleteLevelReferences} = require('./deleteLevel')
const {getAllLevels,getOneLevel,getSpecialitiesLevels,getLevelsWithPagination} = require('./getLevels')
const {updateLevelById} = require('./updateLevel')

module.exports = {
    addLevels,
    deleteLevelById,
    getAllLevels,
    getLevelsWithPagination,
    getOneLevel,
    updateLevelById,
    getSpecialitiesLevels,
    checkLevelReferences,
    deleteLevelReferences
}