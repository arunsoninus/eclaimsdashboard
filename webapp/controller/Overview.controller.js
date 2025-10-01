sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/format/DateFormat",
	"sap/m/MessageToast",
	"sap/ui/integration/library",
	"../utils/services",
	"../utils/utility",
	"../utils/configuration",
	"sap/ui/core/BusyIndicator",
	'sap/ui/core/Fragment',
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/MessageBox"
], function (Controller, JSONModel, DateFormat, MessageToast, integrationLibrary, Services, Utility, Config, BusyIndicator, Fragment,
	ODataModel,MessageBox) {
	"use strict";

	return Controller.extend("nus.edu.eclaims.dashboard.controller.Overview", {
		onInit: function () {

			this.oRouter = this.getOwnerComponent().getRouter();
			this.oRouter.getRoute("RouteOverview").attachMatched(this._onRouteMatched, this);
			this._onRouteMatched();
		},
		_onRouteMatched: function () {
			BusyIndicator.show(0);
			this.initializeModel();
			this.renderNRetrieveDetails();
		},
		initializeModel: function () {
			var oInitializeJsonModel = new JSONModel();
			oInitializeJsonModel.setData({
				"token": null,
				"loggedInUserId": null
			});
			//setting parameter model for cross app navigation
			var oModel = new sap.ui.model.json.JSONModel();
			var obj = {
				"role": ""
			};
			oModel.setData(obj);
			sap.ui.getCore().setModel(oModel, "DashboardParameterModel");
			this.getOwnerComponent().setModel(oInitializeJsonModel, "OverviewDashboardModel");
			var oOverviewDashboardModel = this.getOwnerComponent().getModel("OverviewDashboardModel");
			this.OverviewDashboardModel = oOverviewDashboardModel;
			

		},
		_fnLoadMetaData: function () {
			var serviceName = Config.dbOperations.metadataeclaims;
			// var oHeaders = Utility._headerToken(this);
			var oDataModel = new ODataModel({
				serviceUrl: serviceName
				// headers: oHeaders
			});
			oDataModel.setUseBatch(false);
			oDataModel.metadataLoaded().then(function () {
				this.getOwnerComponent().setModel(oDataModel, "EclaimSrvModel");
			}.bind(this));
		},
		/**
		 * Read Logged In User Details
		 */
		renderNRetrieveDetails: function () {
			Services.getUserInfoDetails(function (oRetData) {
				Utility._assignTokenAndUserInfo(oRetData, this);
				this._fnGenerateCard(oRetData);
			}.bind(this));
		},
		// generateTokenForLoggedInUser: function () {
		// 	Services.fetchLoggedUserToken(this, function (oRetData) {
		// 		Utility._assignTokenAndUserInfo(oRetData, this);
		// 		this._fnGenerateCard(oRetData);
		// 	}.bind(this));
		// },
		_fnGenerateCard: function (oRetData) {
			BusyIndicator.show(0);
			var oRequestPayload = {
					"STF_NUMBER": "81535",//this.OverviewDashboardModel.getProperty("/primaryAssigment/STF_NUMBER"),
					"SF_STF_NUMBER": "81535",//this.OverviewDashboardModel.getProperty("/primaryAssigment/SF_STF_NUMBER"),
					"PROCESS_CODE": "100"
			};
			var serviceUrl = Config.dbOperations.eclaimOverviewDashboard;
			// var serviceUrl = Config.dbOperations.dummy;
			var oHeaders = Utility._amendHeaders(this);
			this._fnLoadMetaData();
			
			Services.fetchDashboardConfig(serviceUrl,"POST",this,oHeaders, oRequestPayload, function (oData) {
				this.OverviewDashboardModel.setProperty("/oOverviewPageData", oData.userProfile);
				this._fnBindIntegrationCard(oData.userProfile, oData.visible);
				
			}.bind(this));
		},
		_fnBindIntegrationCard: function (oData, visible) {
			try {
				this.CardModel = this.getOwnerComponent().getModel("CardModel");
				//setting visibility
				this.CardModel.setProperty("/visible", visible);
				//setting data
				var date = new Date(oData.dataRefreshedAt + ":00 UTC");
				this.CardModel.setProperty("/claimRequestOverview/sap.card/content/data/json", oData.claimRequestOverview);
				this.CardModel.setProperty("/taxBenRequestOverview/sap.card/content/data/json", oData.taxBenRequestOverview);
				this.CardModel.setProperty("/claimRequestOverview/sap.card/header/subTitle", "Refreshed on : " + date.toLocaleString());
					this.CardModel.setProperty("/taxBenRequestOverview/sap.card/header/subTitle", "Refreshed on : " + date.toLocaleString());
				this.CardModel.setProperty("/quickLinks/sap.card/content/data/json", oData.quickLinks);
				this.CardModel.setProperty("/feedBackRequest/sap.card/content/body/0/choices", oData.applications);
				this.CardModel.setProperty("/claimAssistantRequestOverview/sap.card/content/data/json", oData.claimAssistantRequestOverview);
				this.CardModel.setProperty("/claimAssistantRequestOverview/sap.card/header/subTitle", "Refreshed on : " + date.toLocaleString());
				this.CardModel.setProperty("/taskInboxOverview/sap.card/content/data/json", oData.taskInboxCount);
				this.CardModel.setProperty("/taskInboxOverview/sap.card/header/subTitle", "Refreshed on : " + date.toLocaleString());
				this.CardModel.setProperty("/userProfile/sap.card/data/json", oData.data);
				this.CardModel.setProperty("/userProfile/sap.card/content/groups", oData.groups);
				this.CardModel.setProperty("/claimMonthBasedChart/sap.card/content/data/json/list", oData.monthlyClaims);
				this.CardModel.setProperty("/usefullLinks/sap.card/content/data/json", oData.usefullLinks);
				if (visible.elligibleEclaims) {
					this.CardModel.setProperty("/elligibleEclaims/sap.card/data/json", oData.elligible.eclaims);
					this.CardModel.setProperty("/elligibleEclaims/sap.card/header/subTitle", oData.elligible.empCategoryText);
				} else {
					this.CardModel.setProperty("/elligibleEclaims/sap.card/data/json", []);
				}

				this.CardModel.setProperty("/delegationDetails", oData.delegationDetails);

				// this.CardModel.setProperty("/resultCalendar/sap.card/data/json/legendItem", oData.resultCalendar.legendItem);
				// this.CardModel.setProperty("/resultCalendar/sap.card/data/json/item", oData.resultCalendar.item);
				// this.CardModel.setProperty("/feedbackRequestList/sap.card/data/json", oData.previousFeedback);
				// this.CardModel.setProperty("/feedBackRequest/sap.card/content/body/0/columns/1/items/0/text", oData.data.firstName + " " +  oData.data.lastName);

				//getting source of cards
				// var oManifestClaimRequestOverview = this.getView().byId("claimRequestOverview");
				// var oManifestQuickLinks = this.getView().byId("quickLinks");
				// var oManifestClaimAssistantRequestOverview = this.getView().byId("claimAssistantRequestOverview");
				// var oManifestTaskInboxOverview = this.getView().byId("taskInboxOverview");
				var oManifestUserProfile = this.getView().byId("userProfile");
				// var oManifestFeedbackRequest = this.getView().byId("feedbackRequest");
				// var oManifestFeedbackRequestList = this.getView().byId("feedbackRequestList");
				// var oManifestClaimMonthBasedChart = this.getView().byId("claimMonthBasedChart");
				// var oManifestResultCalendar = this.getView().byId("resultCalendar");
				var oManifestPttClaimElligible = this.getView().byId("elligibleEclaims");

				//getting manifest
				// var getManifestClaimRequestOverview = oManifestClaimRequestOverview.getManifest();
				// var getManifestQuickLinks = oManifestClaimRequestOverview.getManifest();
				// var getManifestClaimAssistantRequestOverview = oManifestClaimRequestOverview.getManifest();
				// var getManifestTaskInboxOverview = oManifestTaskInboxOverview.getManifest();
				var getManifestUserProfile = oManifestUserProfile.getManifest();
				// var getManifestFeedbackRequest = oManifestFeedbackRequest.getManifest();
				// var getManifestFeedbackRequestList = oManifestFeedbackRequestList.getManifest();
				// var getManifestClaimMonthBasedChart = oManifestClaimMonthBasedChart.getManifest();
				// var getManifestResultCalendar = oManifestResultCalendar.getManifest();
				var getManifestPttClaimElligible = oManifestPttClaimElligible.getManifest();
				//setting manifest for cards
				// oManifestClaimRequestOverview.setManifestChanges([getManifestClaimRequestOverview]);
				// oManifestQuickLinks.setManifestChanges([getManifestQuickLinks]);
				// oManifestClaimAssistantRequestOverview.setManifestChanges([getManifestClaimAssistantRequestOverview]);
				// oManifestTaskInboxOverview.setManifestChanges([getManifestTaskInboxOverview]);
				oManifestUserProfile.setManifestChanges([getManifestUserProfile]);
				// oManifestFeedbackRequest.setManifestChanges([getManifestFeedbackRequest]);
				// oManifestFeedbackRequestList.setManifestChanges([getManifestFeedbackRequestList]);
				// oManifestClaimMonthBasedChart.setManifestChanges([getManifestClaimMonthBasedChart]);
				// oManifestResultCalendar.setManifestChanges([getManifestResultCalendar]);
				oManifestPttClaimElligible.setManifestChanges([getManifestPttClaimElligible]);
			} catch (err) {
				MessageToast.show(JSON.stringify(err));
			} finally {
				BusyIndicator.hide();
			}

		},
		onPressFeedback: function (oEvent) {
			var oSubmitData = oEvent.getParameters().parameters.data;
			var oRequestPayload = {};
			oRequestPayload.seqNo = "111";
			oRequestPayload.stfNumber = this.OverviewDashboardModel.getProperty("/primaryAssigment/STF_NUMBER");
			oRequestPayload.stfName = "";
			oRequestPayload.createdBy = this.OverviewDashboardModel.getProperty("/primaryAssigment/STF_NUMBER");
			oRequestPayload.createdOn = "2022-12-14";
			oRequestPayload.applicationName = oSubmitData.SelectApplication;
			oRequestPayload.remakrs = oSubmitData.comment;
			oRequestPayload.issueDate = oSubmitData.issueDate;
			var serviceUrl = Config.dbOperations.eclaimsFeedback;
			var oHeaders = Utility._headerToken(this);
			Services._loadDataUsingJsonModel(serviceUrl, oRequestPayload, "POST", oHeaders, function (oData) {
				sap.m.MessageToast.show("Feedback submitted successfully..!!");
			}.bind(this));
		},
		onPressQuicklinks: function (oEvent) {
			var oParameter = oEvent.getSource().getBindingContext("CardModel").getObject();
			this._fnCrossAppNavigationRequest(oParameter.semantic, oParameter.action, oParameter.startupParameter, oParameter);
		},
		onPressClaimantRequestLink: function (oEvent) {
			var oParameter = oEvent.getSource().getBindingContext("CardModel").getObject();
			this._fnCrossAppNavigationRequest(oParameter.semantic, oParameter.action, oParameter.startupparameters, oParameter);
		},
		_fnCrossAppNavigationRequest: function (semanticObject, action, queryParameter, oParameter) {
			if (oParameter.startupParameter) {
				sap.ui.getCore().getModel("DashboardParameterModel").setProperty("/role", oParameter.startupParameter);
			} else if (oParameter.startupparameters) {
				sap.ui.getCore().getModel("DashboardParameterModel").setProperty("/role", oParameter.startupparameters);
			}
			if (oParameter.key) {
				sap.ui.getCore().getModel("DashboardParameterModel").setProperty("/key", oParameter.key);
			}

			var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation"); // get a handle on the global XAppNav service
			var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
				target: {
					semanticObject: semanticObject,
					action: action
				},
				params: {}
			})) || ""; // generate the Hash to display a Supplier
			oCrossAppNavigator.toExternal({
				target: {
					shellHash: hash
				}
			}); // navigate to Supplier application
		},
		onPressCARequestLink: function (oEvent) {
			var oParameter = oEvent.getSource().getBindingContext("CardModel").getObject();
			this._fnCrossAppNavigationRequest(oParameter.semantic, oParameter.action, oParameter.startupparameters, oParameter);
		},
			onPressTaxBenRequestLink: function (oEvent) {
			var oParameter = oEvent.getSource().getBindingContext("CardModel").getObject();
			this._fnCrossAppNavigationRequest(oParameter.semantic, oParameter.action, oParameter.startupparameters, oParameter);
		},
		onPressTaskInboxLink: function (oEvent) {
			var oParameter = oEvent.getSource().getBindingContext("CardModel").getObject();
			// if (oParameter.key) {
			// 	oParameter.startupparameters = oParameter.startupparameters + "&key=" + oParameter.key;
			// }
			this._fnCrossAppNavigationRequest(oParameter.semantic, oParameter.action, oParameter.startupparameters, oParameter);
		},

		onPressUseFulLinks: function (oEvent) {
			var sUrl = oEvent.getSource().getTooltip();
			window.open(sUrl, '_blank');
		},
		_fnCrossAppNavigation: function (semanticObject, action, queryParameter) {
			var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation"); // get a handle on the global XAppNav service
			var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
				target: {
					semanticObject: semanticObject,
					action: action
				},
				params: {

				}
			})) || ""; // generate the Hash to display a Supplier
			// hash = hash + "&/taskdetail/" + project + "/" + objData.TASK_INST_ID + "/" + layout;
			// hash = hash + "?navTo=cross"
			if (queryParameter) {
				hash = hash + queryParameter;
			}
			oCrossAppNavigator.toExternal({
				target: {
					shellHash: hash
				}
			}); // navigate to Supplier application
		},
		/*_onRouteMatched: function (oEvent) {
			this.CardModel = this.getOwnerComponent().getModel("CardModel");
			this.sPath = "model/localdata.json";
			var oJsonModel = new JSONModel();
			oJsonModel.loadData(this.sPath, {}, true);
			oJsonModel.attachRequestCompleted(function (jsonData, response) {
				var oData = jsonData.getSource().getData();
				var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
					pattern: "dd/MM/yyyy HH:mm:ss"
				});
				oData.comparisionDataRefreshedOn = oDateFormat.format(new Date(oData.comparisionDataRefreshedOn));
				if (oData.status) {
					this.CardModel.setProperty("/list1/sap.card/content/data/json", oData.results);
					this.CardModel.setProperty("/list1/sap.card/header/subTitle", "Refreshed on : " + oData.comparisionDataRefreshedOn);
					this.CardModel.setProperty("/list2/sap.card/content/data/json", oData.resultHeadCount);
					this.CardModel.setProperty("/list2/sap.card/header/subTitle", "Refreshed on : " + oData.comparisionDataRefreshedOn);

					
					this.CardModel.setProperty("/userProfile/sap.card/data/json", oData.resultObjectCard);
					this.CardModel.setProperty("/userCalendar/sap.card/data/json", oData.resultCalendar);
					this.CardModel.setProperty("/uluBasedRequest/sap.card/content/data/json", oData.uluBasedRequest);
					// this.CardModel.setProperty("/uluBasedRequest/sap.card/content/data/json", oData.uluBasedRequest);
					// this.CardModel.setProperty("/list3/sap.card/header/subTitle", "Refreshed on : " + oData.comparisionDataRefreshedOn);
					

					var oManifest = this.getView().byId("comparisionManifestModel");
					var oManifestHeaderCount = this.getView().byId("totalHeaderCount");
					var oManifestPlanningData = this.getView().byId("planningData");
					var oManifestUserProfile = this.getView().byId("userProfile");
					var oManifestUserCalendar = this.getView().byId("userCalendar");
					var oManifestUluBasedRequest = this.getView().byId("uluBasedRequest");
					var oManifestFeedbackRequest = this.getView().byId("feedbackRequest");
					
					var getManifestHeaderCount = oManifestHeaderCount.getManifest();
					var getManifest = oManifest.getManifest();
					var getManifestPlanningData = oManifestPlanningData.getManifest();
					var getManifestUserProfile = oManifestUserProfile.getManifest();
					var getManifestUserCalendar = oManifestUserCalendar.getManifest();
					var getManifestUluBasedRequest = oManifestUluBasedRequest.getManifest();
					var getManifestFeedbackRequest = oManifestFeedbackRequest.getManifest();
				
					oManifest.setManifestChanges([getManifest]);
					oManifestHeaderCount.setManifestChanges([getManifestHeaderCount]);
					//	getManifestPlanningData.setManifestChanges([getManifestPlanningData]);
					oManifestPlanningData.setManifestChanges([getManifestPlanningData]);
					oManifestUserProfile.setManifestChanges([getManifestUserProfile]);
					oManifestUserCalendar.setManifestChanges([getManifestUserCalendar]);
					oManifestUluBasedRequest.setManifestChanges([getManifestUluBasedRequest]);
					oManifestFeedbackRequest.setManifestChanges([getManifestFeedbackRequest]);

				} else {
					sap.M.MessageBox.error("Data loading failed..!!");
				}
			}.bind(this));
		},*/

		onAction: function (oEvent) {
			if (oEvent.getParameter("type") === integrationLibrary.CardActionType.Navigation) {
				MessageToast.show("URL: " + oEvent.getParameter("parameters").url);
			}
		},

		resolveCardUrl: function (sUrl) {
			return sap.ui.require.toUrl("sap/ui/integration/sample/CardsLayout/" + sUrl);
		},
		handleResponsivePopoverPress: function (oEvent) {
			var oButton = oEvent.getSource(),
				oView = this.getView();
			var sPath = oEvent.getSource().getBindingContext("CardModel").getPath();
			var objData = this.CardModel.getProperty(sPath);
			this.delegateId = objData.ID;
			if (!this._pPopover) {
				this._pPopover = Fragment.load({
					id: this.createId("resPopOverDelimit"),
					name: "nus.edu.eclaims.dashboard.fragment.DelimitDelegationRequest",
					controller: this
				}).then(function (oPopover) {
					oView.addDependent(oPopover);
					// oPopover.bindElement(objData);
					return oPopover;
				});
			}
			// sap.ui.core.Fragment.byId(this.createId("fraTimePickerSliderDialog1"), "TPS1").setMinutesStep(15);
			this._pPopover.then(function (oPopover) {
				var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
					pattern: "yyyy-MM-dd"
				});
				sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "dbDelimitTo").setMinDate(new Date());
				// sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "dbDelimitTo").setMaxDate(new Date(objData.VALID_TO));
				sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "dbDelimitTo").setValue(oDateFormat.format(new Date()));
				oPopover.openBy(oButton);
			}.bind(this));
		},
		handleCloseDelegationRequest: function (oEvent) {
			// note: We don't need to chain to the _pPopover promise, since this event-handler
			// is only called from within the loaded dialog itself.
			// this.byId("delegationDelimitPopover").close();
			sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "delegationDelimitPopover").close();
		},
		handleSubmitDelegationRequest: function (oEvent) {
			var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
				pattern: "dd.MM.yyyy"
			});
			var delimitDate = sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "dbDelimitTo").getDateValue();
			var serviceUrl = Config.dbOperations.delimitDelegations + this.delegateId + "&validTo=" + oDateFormat.format(delimitDate).toString();
			var oHeaders = Utility._headerToken(this);
			console.log(serviceUrl);
			Services._loadDataUsingJsonModel(serviceUrl, {}, "POST", oHeaders, function (oData) {
				if (oData.getParameter("success")) {
					sap.m.MessageBox.success("Delegation details updated.");
					sap.ui.core.Fragment.byId(this.createId("resPopOverDelimit"), "delegationDelimitPopover").close();
					this._fnGenerateCard(null);
				} else {
					sap.m.MessageBox.error(oData.getParameter("errorobject").message);
				}
			}.bind(this));
		},
		_handleDeleteDelegationDetail: function (id) {
			var oDataModel = this.getOwnerComponent().getModel("EclaimSrvModel");
			var that = this;
			var sUrl = "/TaskDelegationDetailss('" + id + "')";
			oDataModel.remove(sUrl, {
				success: function (oData,response) {
					debugger;
					if (oData) {
						
					}
				},
				error: function (oError) {
					debugger;
				}
			});
		},
		handleDeleteDelegationTask: function (oEvent) {
			debugger;
			var sPath = oEvent.getSource().getBindingContext("CardModel").getPath();
			var objData = this.CardModel.getProperty(sPath)
			MessageBox.confirm("Please confirm before deletion the delegation detail", {
				title: "Confirmation", // default
				onClose: function (oAction) {
					if (oAction === "OK") {
						//make a backend call to Retract the Claim
						this._handleDeleteDelegationDetail(objData.ID);
					} else {
						//do nothing
					}
				}.bind(this),
				styleClass: "", // default
				actions: [sap.m.MessageBox.Action.OK,
					sap.m.MessageBox.Action.CANCEL
				], // default
				emphasizedAction: sap.m.MessageBox.Action.OK, // default
				initialFocus: null, // default
				textDirection: sap.ui.core.TextDirection.Inherit // default
			});
		}
	});
});