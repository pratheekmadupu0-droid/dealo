import type { AffiliateNetworkType, CampaignApprovalStatus } from "@prisma/client";

export interface ProgramCredentialCheck {
  networkType: AffiliateNetworkType;
  configured: boolean;
  websiteApproved: boolean;
  missingEnvVars: string[];
  summary: string;
}

export interface AffiliateLinkBuildRequest {
  destinationUrl: string;
  retailerSlug: string;
  retailerAllowedDomains: string[];
  activePrograms: Array<{
    id: string;
    networkType: AffiliateNetworkType;
    isEnabled: boolean;
    isWebsiteApproved: boolean;
    disclosureText?: string | null;
  }>;
  campaigns: Array<{
    id: string;
    programId: string;
    networkType: AffiliateNetworkType;
    externalCampaign: string;
    approvalStatus: CampaignApprovalStatus;
    isActive: boolean;
    priority: number;
    allowedDomains: string[];
  }>;
}

export interface AffiliateLinkBuildResult {
  validDestination: boolean;
  normalizedDestinationUrl: string;
  monetizedUrl: string;
  isMonetized: boolean;
  trackingMode:
    | "AMAZON_ASSOCIATES_DIRECT"
    | "FLIPKART_AFFILIATE_DIRECT"
    | "ADMITAD_DEEPLINK"
    | "CUELINKS_CONVERSION"
    | "DIRECT_PARTNERSHIP"
    | "NORMAL_LINK"
    | "BLOCKED_DESTINATION";
  programId?: string;
  campaignId?: string;
  disclosureText: string;
  notes: string;
}
