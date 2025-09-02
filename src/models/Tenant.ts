import mongoose, { Schema } from 'mongoose';
import { ITenant, TenantPlan } from '../types/index';

/**
 * Tenant Schema for Multi-Tenant SaaS Architecture
 * Each tenant represents a separate organization/company using the platform
 */
const tenantSchema = new Schema<ITenant>({
  name: {
    type: String,
    required: [true, 'Tenant name is required'],
    trim: true,
    minlength: [2, 'Tenant name must be at least 2 characters'],
    maxlength: [100, 'Tenant name cannot exceed 100 characters']
  },
  plan: {
    type: String,
    enum: Object.values(TenantPlan),
    default: TenantPlan.BASIC,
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
tenantSchema.methods.hasFeatureAccess = function(feature: string): boolean {
  const featureMatrix = {
    [TenantPlan.BASIC]: ['basic_analytics', 'customer_support'],
    [TenantPlan.PRO]: ['basic_analytics', 'customer_support', 'advanced_analytics', 'api_access'],
    [TenantPlan.ENTERPRISE]: ['basic_analytics', 'customer_support', 'advanced_analytics', 'api_access', 'custom_integrations', 'priority_support']
  };

  return featureMatrix[this.plan as TenantPlan]?.includes(feature) || false;
};

/**
 * Static method to find active tenants
 */
tenantSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

export const Tenant = mongoose.model<ITenant>('Tenant', tenantSchema);
