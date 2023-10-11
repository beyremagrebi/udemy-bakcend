const {addLevels} = require('./addLevel')
const {deleteLevelById,checkLevelReferences,deleteLevelReferences} = require('./deleteLevel')
const {getAllLevels,getOneLevel,getSpecialitiesLevels} = require('./getLevels')
const {updateLevelById} = require('./updateLevel')

module.exports = {
    addLevels,
    deleteLevelById,
    getAllLevels,
    getOneLevel,
    updateLevelById,
    getSpecialitiesLevels,
    checkLevelReferences,
    deleteLevelReferences
}