function calculateTotalModules(response) {
    let total = 0;
    
    // Count tronc commun modules
    response.troncCommun.forEach(tronc => {
      tronc.sousPeriodes.forEach(sousPeriode => {
        total += sousPeriode.modules.length;
      });
    });
    
    // Count speciality modules
    response.specialite.forEach(speciality => {
      speciality.sousPeriodes.forEach(sousPeriode => {
        total += sousPeriode.modules.length;
      });
    });
    
    return total;
  }
  
  function prepareModuleTableData(modules) {
    const rows = [];
    modules.forEach(module => {
      module.subjects.forEach((subject, idx) => {
        rows.push([
          idx === 0 ? module.name : '',  // Show module name only once
          subject.name,
          subject.coefficient.toString(),
          subject.credit.toString()
        ]);
      });
    });
    return rows;
  }
  
  module.exports = {
    calculateTotalModules,
    prepareModuleTableData
  };