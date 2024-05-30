const PeriodHelper = require('../helper/periodHelper');
require("../../../../../test/setup");


// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();

describe('getAllPeriodsByLevel method',() => {
  it('should return an array of periods for a valid level code',async() => {
    const testLevelCode = 'fdc33c2c-98e4-4f68-b825-cf2d04bc8bd1';

    const periods = await periodHelper.getAllPeriodsByLevel(testLevelCode);

    expect(Array.isArray(periods)).toBe(true);
  });

  it('should throw an error for an invalid level code',async() => {
    const invalidLevelCode = 'fdc33c2c-98e4-4f68-b825-cf2d04bc8bdds';

    await expect(periodHelper.getAllPeriodsByLevel(invalidLevelCode)).rejects.toThrow('Level not found')
  })
})
