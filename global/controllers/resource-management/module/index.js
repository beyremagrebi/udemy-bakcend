const {addModules} = require('./addModule')
const {deleteModuleById,checkModuleReferences,deleteModuleReferences} = require('./deleteModule')
const {getAllModules,getOneModule,getModulesWithPagination} = require('./getModules')
const {updateModuleById,updateModuleLevel,updateModuleSemester} = require('./updateModule')

module.exports = {addModules,updateModuleSemester,deleteModuleById,updateModuleLevel,getAllModules,getOneModule,updateModuleById,getModulesWithPagination,checkModuleReferences,deleteModuleReferences}
