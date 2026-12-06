import { useCallback, useState } from "react";

export type FeatureType = "invoice" | "quote" | "letterhead" | "general";

/** Compatibility hook: document creation is unrestricted in the private workspace. */
export const useGenerationLimit = (_featureType: FeatureType = "general") => {
  const [showPaywall, setShowPaywall] = useState(false);

  const checkAndProceed = useCallback(async (onAllowed: () => Promise<void> | void) => {
    await onAllowed();
  }, []);

  return {
    canGenerate: true,
    usedToday: 0,
    remainingToday: 0,
    dailyLimit: 0,
    showPaywall,
    setShowPaywall,
    checkAndProceed,
    recordGeneration: async () => {},
  };
};
