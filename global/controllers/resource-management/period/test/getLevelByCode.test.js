const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");

// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();



// Test suite for getLevelByCode method
describe('getLevelByCode method', () => {
  // Test case for a valid level code
  it('should return a level document with populated "periods" field for a valid level code', async () => {
    // Assuming you have a test level in your application database with a known code
    const testLevelCode = 'b77e3e63-a945-4fa3-939c-37c195d5cccd';

    // Call the getLevelByCode method
    const level = await periodHelper.getLevelByCode(testLevelCode);

    // Assert that the level document is not null and contains the expected properties
    expect(level).toBeTruthy();
    expect(level.code).toBe(testLevelCode);
    expect(level.periods).toBeDefined();
    // Add more assertions as needed
  });

  // Test case for an invalid level code
  it('should throw an error for an invalid level code', async () => {
    // Assuming you have an invalid level code
    const invalidLevelCode = 'INVALID_LEVEL';

    // Call the getLevelByCode method and expect it to throw an error
    await expect(periodHelper.getLevelByCode(invalidLevelCode)).rejects.toThrow('Level not found');
  });
});
