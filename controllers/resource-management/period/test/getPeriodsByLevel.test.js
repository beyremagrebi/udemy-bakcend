const PeriodHelper = require('../helper/periodHelper');
const mongoose = require('mongoose');

// Initialize the PeriodHelper instance
const periodHelper = new PeriodHelper();

// Backup and restore collections
const backupCollections = ['levels', 'periods']; // Add other relevant collections
let backupData = {};

// Connect to the actual application database in a testing environment
beforeAll(async () => {
  await mongoose.connect('mongodb://localhost:27017/square');

  // Backup data before tests start
  await backupDataBeforeTests();
});

// Clear collections and restore data after each test
afterEach(async () => {
  await clearCollections();
  await restoreBackupData();
});

// Close the database connection after all tests
afterAll(async () => {
  await mongoose.disconnect();
});

// Test suite for getLevelByCode method
describe('getLevelByCode method', () => {
  // Test case for a valid level code
  it('should return a level document with populated "periods" field for a valid level code', async () => {
    // Assuming you have a test level in your application database with a known code
    const testLevelCode = 'c1dd5031-10b9-49d0-8583-50a762e4e494';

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

  // Additional test cases can be added as needed
});

// Function to backup data before tests
const backupDataBeforeTests = async () => {
  for (const collectionName of backupCollections) {
    const collection = mongoose.connection.collections[collectionName];
    backupData[collectionName] = await collection.find({}).toArray();
  }
};

// Function to clear collections
const clearCollections = async () => {
  for (const collectionName of backupCollections) {
    const collection = mongoose.connection.collections[collectionName];
    await collection.deleteMany({});
  }
};

// Function to restore backup data after each test
const restoreBackupData = async () => {
  for (const [collectionName, data] of Object.entries(backupData)) {
    const collection = mongoose.connection.collections[collectionName];
    await collection.insertMany(data);
  }
};
