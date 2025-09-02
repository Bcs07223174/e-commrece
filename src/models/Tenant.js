"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tenant = void 0;
var mongoose_1 = require("mongoose");
var index_js_1 = require("../types/index.js");
/**
 * Tenant Schema for Multi-Tenant SaaS Architecture
 * Each tenant represents a separate organization/company using the platform
 */
var tenantSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Tenant name is required'],
        trim: true,
        minlength: [2, 'Tenant name must be at least 2 characters'],
        maxlength: [100, 'Tenant name cannot exceed 100 characters']
    },
    plan: {
        type: String,
        enum: Object.values(index_js_1.TenantPlan),
        default: index_js_1.TenantPlan.BASIC,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true,
        required: true,
        index: true // Index for filtering active tenants
    }
}, {
    timestamps: true,
    versionKey: false
});
/**
 * Instance method to check if tenant has specific feature access
 * Used for feature gating based on subscription plan
 */
tenantSchema.methods.hasFeatureAccess = function (feature) {
    var _a;
    var _b;
    var featureMatrix = (_a = {},
        _a[index_js_1.TenantPlan.BASIC] = ['basic_analytics', 'customer_support'],
        _a[index_js_1.TenantPlan.PRO] = ['basic_analytics', 'customer_support', 'advanced_analytics', 'api_access'],
        _a[index_js_1.TenantPlan.ENTERPRISE] = ['basic_analytics', 'customer_support', 'advanced_analytics', 'api_access', 'custom_integrations', 'priority_support'],
        _a);
    return ((_b = featureMatrix[this.plan]) === null || _b === void 0 ? void 0 : _b.includes(feature)) || false;
};
/**
 * Static method to find active tenants
 */
tenantSchema.statics.findActive = function () {
    return this.find({ isActive: true });
};
exports.Tenant = mongoose_1.default.model('Tenant', tenantSchema);
