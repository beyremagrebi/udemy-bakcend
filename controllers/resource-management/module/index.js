const {addModules} = require('./addModule')
const {deleteModuleById,checkModuleReferences,deleteModuleReferences} = require('./deleteModule')
const {getAllModules,getOneModule,getModulesWithPagination} = require('./getModules')
const {updateModuleById,updateModuleLevel} = require('./updateModule')

module.exports = {addModules,deleteModuleById,updateModuleLevel,getAllModules,getOneModule,updateModuleById,getModulesWithPagination,checkModuleReferences,deleteModuleReferences}