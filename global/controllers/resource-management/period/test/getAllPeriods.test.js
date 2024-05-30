const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");


// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();



// Test suite for getAllPeriods method
describe('getAllPeriods method', () => {
  // Test case for a valid facility ID
  it('should return an array of periods for a valid facility ID', async () => {
    // Assuming you have a test facility in your application database with a known ID
    const testFacilityId = '6564753febc32fbb3c9a1d7c';

    // Call the getAllPeriods method
    const periods = await periodHelper.getAllPeriods(testFacilityId);

    // Assert that the result is an array
    expect(Array.isArray(periods)).toBe(true);
  });

  // Test case for an invalid facility ID
  it('should throw an error for an invalid facility ID', async () => {
    // Assuming you have an invalid facility ID
    const invalidFacilityId = '6564753febc32fbb3c9a1d7d';

    // Call the getAllPeriods method and expect it to throw an error
    await expect(periodHelper.getAllPeriods(invalidFacilityId)).rejects.toThrow('Facility not found');
  });
});
