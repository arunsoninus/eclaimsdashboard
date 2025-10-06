sap.ui.define([
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/FilterType",
	"sap/ui/core/Fragment",
	"sap/ui/model/Sorter",
	"sap/ui/model/json/JSONModel",
	"./services",
	"./configuration",
	"sap/m/Dialog",
	"sap/m/Text"
], function (Filter, FilterOperator, FilterType, Fragment, Sorter, JSONModel, Services, Config, Dialog, Text) {
	"use strict";
	var utility = ("nus.edu.eclaims.dashboard.utils.utility", {
		_fnAppModelGetProperty: function (component, sPath) {
			return component.OverviewDashboardModel.getProperty(sPath) ? component.OverviewDashboardModel.getProperty(sPath) : "";
		},
		_fnAppModelSetProperty: function (component, sPath, sValue) {
			return component.OverviewDashboardModel.setProperty(sPath, sValue);
		},
		_assignTokenAndUserInfo: function (oRetData, component) {
			// component.OverviewDashboardModel.setProperty("/token", oRetData.token);
			if (!!oRetData.staffInfo) {
				if (!!oRetData.staffInfo.primaryAssignment) {
					component.OverviewDashboardModel.setProperty("/loggedInUserStfNumber", oRetData.staffInfo.primaryAssignment.STF_NUMBER);
					component.OverviewDashboardModel.setProperty("/loggedInUserSfStfNumber", oRetData.staffInfo.primaryAssignment.SF_STF_NUMBER);
					//to incorporate primary and secondary assignments(concurrent case ULU and FDLUs)	
					component.OverviewDashboardModel.setProperty("/primaryAssigment", oRetData.staffInfo.primaryAssignment);
				}
				if (!!oRetData.staffInfo.otherAssignments) {
					component.OverviewDashboardModel.setProperty("/otherAssignments", oRetData.staffInfo.otherAssignments);
				}
				if (!!oRetData.staffInfo.claimAuthorizations) {
					component.OverviewDashboardModel.setProperty("/claimAuthorizations", oRetData.staffInfo.claimAuthorizations);
				}
				component.OverviewDashboardModel.setProperty("/staffInfo", oRetData.staffInfo);
				if (!!oRetData.staffInfo.primaryAssignment) {
					var sListUluFdluQuickView = oRetData.staffInfo.primaryAssignment.ULU_T.concat("(", oRetData.staffInfo.primaryAssignment.ULU_C).concat(
						") / ", oRetData.staffInfo.primaryAssignment.FDLU_T).concat("(", oRetData.staffInfo.primaryAssignment.FDLU_C).concat(")", "");
				}
				if (!!oRetData.staffInfo.otherAssignments) {
					for (var t = 0; t < oRetData.staffInfo.otherAssignments.length; t++) {
						var oOtherAssign = oRetData.staffInfo.otherAssignments[t];
						sListUluFdluQuickView = sListUluFdluQuickView.concat("\n\n", oOtherAssign.ULU_T).concat("(", oOtherAssign.ULU_C).concat(") / ",
							oOtherAssign.FDLU_T).concat("(", oOtherAssign.FDLU_C).concat(")", "");
					}
				}
				component.OverviewDashboardModel.setProperty("/sClaimaintListUluFdlu", sListUluFdluQuickView);
			}
		},
		_amendHeaders: function (component) {
			var oHeaders = {
				"Content-Type": "application/json",
				"Accept": "application/json",
				"X-User-Id":"PTT_CA1"
			};
			return oHeaders;
		}
	});
	return utility;
}, true);