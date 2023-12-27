const PeriodHelper = require('../helper/periodHelper');
require("../../../../test/setup");

// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();

// Your test cases go here
describe('updatePeriodByCode method', () => {
  // Test case for updating an existing period
  it('should update an existing period and return success message', async () => {
    // Assuming you have a test period in your application database with a known code
    const testPeriodCode = '194ed6eb-f5cd-4f52-ba5f-13370efd7cf5';

    // Assuming you have some update data
    const updateData = {
      name:"first"
    };

    // Call the updatePeriodByCode method
    const result = await periodHelper.updatePeriodByCode(testPeriodCode, updateData);

    // Assert that the result contains the success message
    expect(result.message).toBe('Period is updated successfully');

    // Add more specific assertions based on your expectations
  });

  // Test case for updating a non-existing period
  it('should throw an error for updating a non-existing period', async () => {
    // Assuming you have a non-existing period code
    const nonExistingPeriodCode = 'NON_EXISTING_PERIOD_CODE';

    // Assuming you have some update data
    const updateData = {
      name:"first"
    };

    // Call the updatePeriodByCode method and expect it to throw an error
    await expect(periodHelper.updatePeriodByCode(nonExistingPeriodCode, updateData))
      .rejects.toThrow('Period not found');
  });
});
