const {addLevels} = require('./addLevel')
const {deleteLevelById} = require('./deleteLevel')
const {getAllLevels,getOneLevel} = require('./getLevels')
const {updateLevelById} = require('./updateLevel')

module.exports = {
    addLevels,
    deleteLevelById,
    getAllLevels,
    getOneLevel,
    updateLevelById
}