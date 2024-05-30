const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");


// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();


// Test suite for getAllPeriods method
describe('getOnePeriodByCode method', () => {
  // Test case for a valid period CODE
  it('should return the period document', async () => {
    const testPeriodCode = '0d2761f6-cc5a-428d-8a2d-fb2c54b5a63c';

    // Call the getOnePeriodByCode method
    const period = await periodHelper.getOnePeriodByCode(testPeriodCode);

    expect(period).toBeTruthy();
  });

  // Test case for an invalid facility ID
  it('should throw an error for an invalid facility ID', async () => {
    // Assuming you have an invalid facility ID
    const invalidLevelCode = '6564753febc32fbb3c9a1d7d';

    // Call the getAllPeriods method and expect it to throw an error
    await expect(periodHelper.getOnePeriodByCode(invalidLevelCode)).rejects.toThrow('Period not found');
  });
});
