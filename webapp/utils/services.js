sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/Device",
	"./configuration"
], function (JSONModel, Device, Config) {
	"use strict";

	return {

		fetchLoggedUserToken: function (sThis, callBackFx) {
			var that = this;
			var userModel = new sap.ui.model.json.JSONModel();
			userModel.loadData("/services/userapi/currentUser", null, false);
			sap.ui.getCore().setModel(userModel, "userapi");
			userModel.dataLoaded().then(function () {
				var sUserName = sap.ui.getCore().getModel("userapi").getData().name;
			// sUserName = 'PTT_CA1'; //'CHELUK';//'CHESHLE';//'YNCTHRJ';//'CHEAD';
				sThis.OverviewDashboardModel.setProperty("/loggedInUserId", sUserName);
			that._getUserDetails(sThis, that, sUserName, callBackFx);
			}.bind(sThis));
		},
	
			_getUserDetails: function (sThis, that, sUserName, callBackFx) {
			var oHeaders = {
                    "Content-Type": "application/json"
                };
                var oPayload = {
                    "userName": sUserName
                };
			var sUrl = Config.dbOperations.eclaimAuthToken;
			var authModel = new JSONModel();
			authModel.loadData(sUrl, JSON.stringify(oPayload), null, "POST", false, false,oHeaders);
			// sUrl = sUrl + sUserName;
			// authModel.loadData(sUrl, null, null, "GET", false, false);
			authModel.attachRequestCompleted(function (oResponse) {
				if (oResponse.getParameters().success) {
					if (oResponse.getSource().getProperty("/token")) {
						var userDetails = that.getUserInfoDetails(oResponse.getSource().getProperty("/token"));
						Object.assign(userDetails, oResponse.getSource().getData());
						callBackFx(userDetails);
					}
				} else {
					if (oResponse.getParameters()['errorobject'].statusCode === 503) {
						sThis.AppModel.setProperty("/ErrorPageDescription", oResponse.getParameters()['errorobject'].responseText);
						sThis.AppModel.setProperty("/ErrorPageTitle", "Service Maintenance");
						sThis.AppModel.setProperty("/ErrorPageText", "Please reach out to the admin team if not started working in next 10 minutes.");
						sThis.oRouter.navTo("NotFound", true);
						return;
					}
				}

			}.bind(sThis));
		},
		// getUserInfoDetails: function (userToken) {
		// 	var userInfoModel = new JSONModel();
		// 	var oHeaders = {
		// 		"Accept": "application/json",
		// 		"Authorization": "Bearer" + " " + userToken,
		// 		"AccessPoint": "A",
		// 		"Content-Type": "application/json"
		// 	};
		// 	userInfoModel.loadData(Config.dbOperations.userDetails, null, false, "GET", false, false, oHeaders);
		// 	return userInfoModel.getData();
		// },
		getUserInfoDetails: function (callBackFx) {
			var userInfoModel = new JSONModel();
			userInfoModel.loadData(Config.dbOperations.userDetails, null, true, "GET");
			userInfoModel.attachRequestCompleted(function (oResponse) {
				if (oResponse.getSource().getData() &&  oResponse.getSource().getData().d && oResponse.getSource().getData().d.getUserDetails) {
					callBackFx(oResponse.getSource().getData().d.getUserDetails);
				} else {
					callBackFx({});
				}
			}.bind(this));
		},
		fetchLoggeInUserImage: function (sThis, callBackFx) {
			var oPhotoModel = new JSONModel();
			var sUrl = Config.dbOperations.fetchPhotoUser;
			var staffId = sThis.OverviewDashboardModel.getProperty("/loggedInUserStfNumber");
			sUrl = sUrl + "?userId=" + staffId;
			var token = sThis.OverviewDashboardModel.getProperty("/token");
			var oHeaders = {
				"Accept": "application/json",
				"Authorization": "Bearer" + " " + token
			};
			oPhotoModel.loadData(sUrl, null, null, "GET", null, null, oHeaders);
			oPhotoModel.attachRequestCompleted(function (oResponse) {
					var aPhoto = oResponse.getSource().getData().d ? [] : oPhotoModel.getData().d.results;
				if (aPhoto.length) {
					callBackFx(oResponse.getSource().getData().d.results[0]);
				} else {
					callBackFx({});
				}
			}.bind(sThis));

		},

		fetchPhotoOfUser: function (sThis, staffId) {
			var oPhotoModel = new JSONModel();
			var sUrl = Config.dbOperations.fetchPhotoUser;
			sUrl = sUrl + "?userId=" + staffId;
			var token = sThis.OverviewDashboardModel.getProperty("/token");
			var oHeaders = {
				"Accept": "application/json",
				"Authorization": "Bearer" + " " + token
			};
			oPhotoModel.loadData(sUrl, null, null, "GET", null, null, oHeaders);
			oPhotoModel.attachRequestCompleted(function (oResponse) {
				sThis.OverviewDashboardModel.setProperty("/claimRequest/createClaimRequest/Photo", oResponse.getSource().getData().d.results[0] ?
					"data:image/png;base64," + oResponse.getSource().getData().d.results[0].photo : null);
			}.bind(sThis));

		},
		_readDataUsingOdataModel: function (serviceUrl, oDataModel, component, aFilter, callBackFx) {
			oDataModel.read(serviceUrl, {
				filters: aFilter,
				success: function (oData) {
					if (oData) {
						callBackFx(oData);

					}
				}.bind(component),
				error: function (oError) {
					callBackFx(oError);
				}
			});
		},
		fetchDashboardConfig: function (sUrl,method, component, oHeaders, oPayload, callBackFx) {
			var dashboardModel = new JSONModel();
			var dashboardPayload;
			if(method === "POST"){
				dashboardPayload = {
					"data" : oPayload
				};
				dashboardPayload = JSON.stringify(dashboardPayload);
			}
			
			dashboardModel.loadData(sUrl, dashboardPayload, null, method, null, null, oHeaders);
			dashboardModel.attachRequestCompleted(function (oResponse) {
				var dData = (oResponse && oResponse.getSource() && oResponse.getSource().getData() && oResponse.getSource().getData().value) ? oResponse.getSource().getData().value : {};
				callBackFx(dData);
			}.bind(component));
		},
		_loadDataUsingJsonModel: function (serviceUrl, oPayload, httpMethod, headers, callBackFx) {
			var oModel = new JSONModel();
			var sPayload = null;
			if (oPayload) {
				if (httpMethod === "GET") {
					sPayload = oPayload;
				} else {
					sPayload = JSON.stringify(oPayload);
				}
			}
			oModel.loadData(serviceUrl, sPayload, null, httpMethod, null, null, headers);
			oModel.attachRequestCompleted(function (oResponse) {
				callBackFx(oResponse);
			});
		}
	};
});