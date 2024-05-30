// Import necessary modules and models
const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");

// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();

// Your test cases go here
describe('deletePeriodByCode method', () => {
  // Test case for deleting an existing period
  it('should delete an existing period and return success message', async () => {
    // Assuming you have a test period in your application database with a known code
    const testPeriodCode = '194ed6eb-f5cd-4f52-ba5f-13370efd7cf5';

    // Call the deletePeriodByCode method
    const result = await periodHelper.deletePeriodByCode(testPeriodCode);

    // Assert that the result contains the success message and status code 200
    expect(result.message).toBe('Period is deleted successfully');
    expect(result.status).toBe(200);
  });

  // Test case for deleting a non-existing period
  it('should return an error for deleting a non-existing period', async () => {
    // Assuming you have a non-existing period code
    const nonExistingPeriodCode = 'NON_EXISTING_PERIOD_CODE';

    // Call the deletePeriodByCode method and expect it to return an error with status code 404
    const result = await periodHelper.deletePeriodByCode(nonExistingPeriodCode);
    expect(result.error).toBe('Period not found');
    expect(result.status).toBe(404);
  });
});
