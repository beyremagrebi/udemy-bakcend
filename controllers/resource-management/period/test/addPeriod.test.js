// Import the necessary modules and the PeriodHelper class
const PeriodHelper = require("../helper/periodHelper");

// Create a mock user object for testing
const mockUser = {
  role: 'company-admin',
  ownedFacilities: [
    { _id: 'facilityId1' },
    { _id: 'facilityId2' },
    // Add more mock facilities as needed
  ],
  facility: 'facilityId3',
};

// Mock the necessary parts of the request object
const mockReq = {
  user: mockUser,
  query: {
    facilityId: 'facilityId1', // You can change this to test different scenarios
  },
};

// Test suite for the getFacilityId function
describe('PeriodHelper - getFacilityId', () => {
  it('should return the specified facility ID for company-admin with access', async () => {
    // Arrange
    const periodHelper = new PeriodHelper();

    // Act
    const result = await periodHelper.getFacilityId(mockReq, mockUser);

    // Assert
    expect(result).toBe('facilityId1'); // Adjust based on your mock data and scenario
  });

  it('should throw an error for company-admin without access', async () => {
    // Arrange
    const periodHelper = new PeriodHelper();

    // Change the facilityId in the mockReq to a facility without access
    mockReq.query.facilityId = 'invalidFacilityId';

    // Act and Assert
    await expect(async () => {
      await periodHelper.getFacilityId(mockReq, mockUser);
    }).rejects.toThrow('You don\'t have any access to add in this facility');
  });

  it('should return user facility for admin users', async () => {
    // Arrange
    const periodHelper = new PeriodHelper();

    // Change the user's role to a non-company-admin role
    mockUser.role = 'admin';

    // Act
    const result = await periodHelper.getFacilityId(mockReq, mockUser);

    // Assert
    expect(result).toBe('facilityId3');
  });
});
