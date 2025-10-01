sap.ui.define([],
	function () {

		return {
			getRandomNumber: function () {
				return Math.floor(Math.random() * Math.floor(5));
			},
			taskOperations: {},
			gwTaskOperations: {},
			sfOperations: {},
			processOperations: {},
			dbOperations: {
				userDetails: "/v2/util/getUserDetails()",
				fetchPhotoUser: "/rest/photo/api",
				fetchFilterLookup: "/rest/eclaims/filter",
				taskProcessHistory: "/rest/inbox/getProcessTrackerDetails?draftId=",
				metadataclaims: "/v2/catalog",
				metadataeclaims: "/eclaims",
				eclaimRequestViewCount: "/EclaimRequestViews/$count",
				statusConfig: "/StatusConfigs",
				chrsJobInfo: "/ChrsJobInfos",
				eclaimOverviewDashboard:"/eclaims/eclaimsOverviewDashboard",
				dummy:"/util/custom/pankaj",
				dummyget:"/eclaims/dummy",
				eclaimsFeedback:"/rest/eclaims/feedback",
				delimitDelegations:"/rest/eclaims/delimitDelegation?id="
			}

		};
	});