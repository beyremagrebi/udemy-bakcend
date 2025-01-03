function transformTroncData(tronc) {
    return tronc.sousPeriodes.flatMap((periode) => 
      periode.modules.flatMap((module) => 
        module.subjects.map((subject) => [
          periode.name || '',
          subject.code || '',
          subject.name || '',
          subject.coursHours || '',
          subject.tdHours || '',
          subject.tpHours || '',
          subject.totalHours || '',
          subject.credit || '',
          subject.ueCredit || '',
          'C',
          'X',
          'X'
        ])
      )
    );
  }
  
  function transformSpecialityData(specialite) {
    return specialite.sousPeriodes.flatMap((periode) => 
      periode.modules.flatMap((module) => 
        module.subjects.map((subject) => [
          periode.name || '',
          module.name || '',
          subject.name || '',
          subject.coefficient || '',
          subject.credit || ''
        ])
      )
    );
  }
  
  module.exports = {
    transformTroncData,
    transformSpecialityData
  };