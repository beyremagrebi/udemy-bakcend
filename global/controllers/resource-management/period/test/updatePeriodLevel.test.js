const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");

// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();

// Your test cases go here
describe('updatePeriodLevelByCode method', () => {
  // Test case for updating the level of an existing period
  it('should update the level of an existing period and return success message', async () => {
    // Assuming you have a test period in your application database with a known code
    const testPeriodCode = '0d2761f6-cc5a-428d-8a2d-fb2c54b5a63c';

    // Assuming you have a test new level code in your application database with a known code
    const testNewLevelCode = 'fdc33c2c-98e4-4f68-b825-cf2d04bc8bd1';

    // Call the updatePeriodLevelByCode method
    const result = await periodHelper.updatePeriodLevelByCode(testPeriodCode, testNewLevelCode);

    // Assert that the result contains the success message
    expect(result.message).toBe('Period is updated successfully');

    // Add more specific assertions based on your expectations
  });

  // Test case for updating the level of a non-existing period
  it('should throw an error for updating the level of a non-existing period', async () => {
    // Assuming you have a non-existing period code
    const nonExistingPeriodCode = 'NON_EXISTING_PERIOD_CODE';

    // Assuming you have a test new level code in your application database with a known code
    const testNewLevelCode = 'b77e3e63-a945-4fa3-939c-37c195d5cccd';

    // Call the updatePeriodLevelByCode method and expect it to throw an error
    await expect(periodHelper.updatePeriodLevelByCode(nonExistingPeriodCode, testNewLevelCode))
      .rejects.toThrow('Period not found');
  });

  // Test case for updating the level with a non-existing new level
  it('should throw an error for updating the level with a non-existing new level', async () => {
    // Assuming you have a test period in your application database with a known code
    const testPeriodCode = '0d2761f6-cc5a-428d-8a2d-fb2c54b5a63c';

    // Assuming you have a non-existing new level code
    const nonExistingNewLevelCode = 'NON_EXISTING_NEW_LEVEL_CODE';

    // Call the updatePeriodLevelByCode method and expect it to throw an error
    await expect(periodHelper.updatePeriodLevelByCode(testPeriodCode, nonExistingNewLevelCode))
      .rejects.toThrow('New level is not found');
  });
});
