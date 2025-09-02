"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantPlan = exports.UserRole = void 0;
/**
 * User roles for authorization
 * Extensible for future role-based access control
 */
var UserRole;
(function (UserRole) {
    UserRole["CUSTOMER"] = "customer";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
/**
 * Tenant subscription plans
 * Used for feature gating and billing
 */
var TenantPlan;
(function (TenantPlan) {
    TenantPlan["BASIC"] = "basic";
    TenantPlan["PRO"] = "pro";
    TenantPlan["ENTERPRISE"] = "enterprise";
})(TenantPlan || (exports.TenantPlan = TenantPlan = {}));
