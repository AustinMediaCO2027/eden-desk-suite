import type { Profile } from "@/hooks/useProfile";

export interface InvoiceBankingDetails {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branchCode: string;
  accountType: string;
}

const clean = (value: string | null | undefined) => value?.trim() || "";

export const getInvoiceBankingDetails = (
  profile: Profile | null | undefined,
): InvoiceBankingDetails | null => {
  if (!profile) return null;

  const details = {
    bankName: clean(profile.bank_name),
    accountHolder: clean(profile.bank_account_holder) || clean(profile.company_name),
    accountNumber: clean(profile.bank_account_number),
    branchCode: clean(profile.bank_branch_code),
    accountType: clean(profile.bank_account_type),
  };

  const hasBankingDetails = Boolean(
    details.bankName || details.accountNumber || details.branchCode || details.accountType,
  );

  return hasBankingDetails ? details : null;
};
