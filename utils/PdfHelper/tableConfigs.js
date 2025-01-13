const commonTableStyles = {
    width: 550,
    padding: 2,   
    divider: {
      header: { disabled: false, width: 1, opacity: 1 },
      horizontal: { disabled: false, width: 0.5, opacity: 0.5 }
    },
    cellsPadding: 2,
    marginTop: 2,
    marginBottom: 2
  };
  
  const mainTableConfig = {
    headers: [
      'Unité d\'enseignement',
      'Matières',
      'Crs',
      'TD',
      'TP',
      'Total',
      'CR',
      'UE',
      'Coef',
      'UE',
      'CC',
      'Mixte'
    ],
    options: {
      ...commonTableStyles,
      columnsSize: [100, 140, 30, 30, 30, 35, 25, 25, 30, 25, 25, 35],
      prepareHeader: () => ({
        font: 'Helvetica-Bold',
        fontSize: 9,
        align: 'center'
      }),
      prepareRow: () => ({
        font: 'Helvetica',
        fontSize: 8,
        align: 'left'
      })
    }
  };
  
  const specialityTableConfig = {
    headers: [
      'Unité d\'enseignement',
      'Matières',
      'Volume horaire',
      'Crédits',
      'Evaluation'
    ],
    options: {
      ...commonTableStyles,
      columnsSize: [120, 180, 100, 70, 60],
      prepareHeader: () => ({
        font: 'Helvetica-Bold',
        fontSize: 9,
        align: 'center'
      }),
      prepareRow: () => ({
        font: 'Helvetica',
        fontSize: 8,
        align: 'left'
      })
    }
  };
  
  module.exports = {
    mainTableConfig,
    specialityTableConfig
  };