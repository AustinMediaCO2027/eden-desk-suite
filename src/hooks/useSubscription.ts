import { useCallback, useMemo } from "react";

export type PlanName = "free" | "standard" | "silver" | "premium" | "yearly";

export interface PlanPermissions {
  invoices: boolean;
  quotes: boolean;
  downloadPdf: boolean;
  emailSending: boolean;
  letterheads: boolean;
  tasks: boolean;
  goals: boolean;
  aiAgent: boolean;
  unlimitedAi: boolean;
  fileManager: boolean;
  purchaseOrders: boolean;
  clientStatements: boolean;
  accountingReports: boolean;
  advancedReports: boolean;
  exportExcel: boolean;
  maxAiPromptsPerDay: number | null;
}

const PRIVATE_PERMISSIONS: PlanPermissions = {
  invoices: true,
  quotes: true,
  downloadPdf: true,
  emailSending: true,
  letterheads: true,
  tasks: true,
  goals: true,
  aiAgent: true,
  unlimitedAi: true,
  fileManager: true,
  purchaseOrders: true,
  clientStatements: true,
  accountingReports: true,
  advancedReports: true,
  exportExcel: true,
  maxAiPromptsPerDay: null,
};

/** Compatibility hook: the private owner workspace has no plans or feature limits. */
export const useSubscription = () => {
  const canUseFeature = useCallback((feature: keyof PlanPermissions): boolean => {
    return PRIVATE_PERMISSIONS[feature] as boolean;
  }, []);

  return {
    currentPlan: "premium" as PlanName,
    permissions: PRIVATE_PERMISSIONS,
    isPaid: true,
    canUseFeature,
    planDisplayName: "Private Access",
    loading: false,
  };
};
