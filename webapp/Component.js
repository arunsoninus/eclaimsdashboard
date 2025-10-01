sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"nus/edu/eclaims/dashboard/model/models",
	"sap/ui/core/BusyIndicator"
], function (UIComponent, Device, models,BusyIndicator) {
	"use strict";

	return UIComponent.extend("nus.edu.eclaims.dashboard.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function () {
			
			BusyIndicator.show(0);
			
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// enable routing
			this.getRouter().initialize();

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
		}
	});
});