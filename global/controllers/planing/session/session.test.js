require("../../../../test/setup");

const SessionHelper = require("./sessionHelper");

const mockSessionRequest = {
  body:{
    duree:2,
    day:"Lundi",
    startTime:"start time",
    endTime:"end time",
    week:"toute",
    isByGroup:true,
    groups:[
       {
        groupOne:{
            salle:"659bb87c634ba15458a7b571",
            salleLink:"https://"
        },
        groupTwo:{
            salle:"659bb87c634ba15458a7b571",
            salleLink:"https://"
        }
       }
    ],
    subject:"659bb8e0634ba15458a7b5db",
    subjectType:"TD",
    salleType:"Presentiel",
    salle:"659bb87c634ba15458a7b571",
    salleLink:"https://"
  },
  params:{
    planId:"659faba9b93802a63a6a7211"
  }
 
};


const sessionHelper = new SessionHelper();

describe('SessionHelper',() => {
  describe("addSession",() => {
    it("should successfully add session",async() => {
      const result = await sessionHelper.addSession(mockSessionRequest);
      expect(result.status).toBe(201);
    })
  });
});
