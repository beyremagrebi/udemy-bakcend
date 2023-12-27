// Import necessary modules and the PeriodHelper class
const PeriodHelper = require("../helper/periodHelper");

const mockLevel = "c1dd5031-10b9-49d0-8583-50a762e4e494";


// Test suite for the getLevelByCode function
describe('PeriodHelper - getLevelByCode', () => {

  it('should return the level for a valid level code', async () => {
    // Arrange
    const periodHelper = new PeriodHelper();

    // Act
    const result = await periodHelper.getLevelByCode('c1dd5031-10b9-49d0-8583-50a762e4e494');

    // Assert
    expect(result).toEqual(mockLevel);
  });

  it('should throw an error for an invalid level code', async () => {
    // Arrange
    const periodHelper = new PeriodHelper();

    // Act and Assert
    await expect(async () => {
      await periodHelper.getLevelByCode('invalidLevelCode');
    }).rejects.toThrow('Level not found');
  });
});
