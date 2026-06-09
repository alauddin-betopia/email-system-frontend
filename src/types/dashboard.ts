export interface TDashboard {
    status_counts: StatusCounts;
    total_voters_by_panel: TotalVotersByPanel;
    user_counts_by_role: UserCountsByRole;
    payment_summary: PaymentSummary;
    membership_summary: MembershipSummary;
    panel_wise_summary: PanelWiseSummary[];
    membership_wise_summary: MembershipWiseSummary[];
    payment_transaction: PaymentTransaction;
    total_voters: number;
    stripe_fee_summary: StripeFeeSummary;
}

interface PaymentTransaction {
    count_stripe_transaction: number;
    count_stripe_transaction_amount: string;
    count_cash_transaction: number;
    count_cash_transaction_amount: number;
}

/* ---------- Membership Wise Summary ---------- */
export interface MembershipWiseSummary {
    membership_id: number;
    membership_name: string;
    total_voters: number;
    total_paid_amount: string; // API returns numeric as string, e.g. "400.00"
    total_pending_amount: string; // same here
}

/* ---------- Panel Wise Summary ---------- */
export interface PanelWiseSummary {
    panel_id: number;
    panel_name: string;
    total_paid_amount: string;
    total_paid_amount_life_member: string;
    total_paid_amount_standard_member: string;
    total_pending_amount: string;
    total_pending_amount_life_member: string;
    total_pending_amount_standard_member: string;
    total_voters: number;
    total_life_member: number;
    total_standard_member: number;
    total_pending_members: number;
    // upcoming
    total_registered_members?: number;
    total_disputed_members?: number;
    total_rejected_members?: number;
}

/* ---------- Membership Summary ---------- */
export interface MembershipSummary {
    standard_members: number;
    life_members: number;
}

/* ---------- Payment Summary ---------- */
export interface PaymentSummary {
    approved_paid_amount: number;
    pending_payment_amount: string;
    paid_disputed_amount: string;
}

/* ---------- User Counts ---------- */
export interface UserCountsByRole {
    "Super Admin": number;
    "Election Commission": number;
    "Panel Admin": number;
    Voter: number;
}

/* ---------- Panel Totals ---------- */
export interface TotalVotersByPanel {
    [panelName: string]: number;
}

/* ---------- Status Counts ---------- */
export interface StatusCounts {
    registered: number;
    rejected: number;
    disputed: number;
}

export interface StripeFeeSummary {
    total_stripe_transaction_amount: string;
    total_standard_member_fee_stripe: string;
    total_life_member_fee_stripe: string;
    total_stripe_transaction_fee: string;
}
