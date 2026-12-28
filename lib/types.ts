export type LeadStatus = "new" | "contacted" | "appointment" | "visited" | "converted" | "lost";
export type LeadSource = "WhatsApp" | "Instagram" | "Google" | "Walk-in" | "Referral" | "Website";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  treatment: string;
  status: LeadStatus;
  source: LeadSource;
  /** ISO date string */
  createdAt: string;
  /** ISO date string, or null when no follow-up is scheduled */
  followUpAt: string | null;
  notes: string;
  /** Estimated treatment value in INR (demo figures only) */
  valueInr: number;
}

export interface MessageTemplate {
  id: string;
  title: string;
  body: string;
}
