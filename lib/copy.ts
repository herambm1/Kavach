import type { Tactic } from "./types";

/** Plain-language labels for each scam tactic, shown to users. */
export const TACTIC_COPY: Record<Tactic, { label: string; sentence: string }> = {
  authority_impersonation: { label: "AUTHORITY", sentence: "Says they are police or an official" },
  threat_arrest_legal: { label: "THREAT", sentence: "Threatens arrest or legal action" },
  urgency_deadline: { label: "URGENCY", sentence: "Pushes you to act right now" },
  secrecy_isolation: { label: "SECRECY", sentence: "Tells you not to tell anyone" },
  money_transfer_request: { label: "MONEY", sentence: "Asks you to send money" },
  otp_or_credentials_request: { label: "OTP", sentence: "Asks for an OTP or password" },
  remote_access_app: { label: "REMOTE APP", sentence: "Asks you to install an app" },
  emotional_family_emergency: { label: "FAMILY EMERGENCY", sentence: "Says a family member is in trouble" },
  too_good_offer: { label: "TOO GOOD", sentence: "Offers easy money or a prize" },
  fake_video_setup: { label: "FAKE SETUP", sentence: "Video looks staged" },
};
