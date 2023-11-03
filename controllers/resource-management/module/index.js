const {addModules} = require('./addModule')
const {deleteModuleById} = require('./deleteModule')
const {getAllModules,getOneModule,getModulesWithPagination} = require('./getModules')
const {updateModuleById} = require('./updateModule')

module.exports = {addModules,deleteModuleById,getAllModules,getOneModule,updateModuleById,getModulesWithPagination}