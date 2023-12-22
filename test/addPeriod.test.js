import { describe, it, expect } from 'vitest'
import { addPeriod } from '../controllers/resource-management/period/addPeriod'

describe('addPeriod', () => {

  it('should add a new period', async () => {
    const req = {
      user: {
        role: 'company-admin',
        ownedFacilities: ['6548e4a88fa1eb5210211775']  
      },
      query: {
        facilityId: '6548e4a88fa1eb5210211775'
      },
      body: [{
        name: 'Fall 2022',
        startDate: Date.now(),
        endDate: Date.now(),
        level: '409a30ac-5517-4acb-b43b-12ece345e24d' 
      }]
    }

    const res = {
      status: () => res,
      json: () => res
    }

    await addPeriod(req, res)

    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith([{ name: 'Fall 2022' }]);
   
  },30000)

})
