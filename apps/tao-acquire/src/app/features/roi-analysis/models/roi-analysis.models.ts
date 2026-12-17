export interface RoiSettingsDTO {
  id: string;
  hourlyLabourCost: number;
  currencyCode: string;
}

export interface updateRoiSettingsDTO {
  hourlyLabourCost: number;
  currencyCode: string;
}

export interface updateOrgBenchmarksDTO {
  benchmarks: BenchmarksDTO[];
}

export interface BenchmarksDTO {
  activityCode: string;
  activityName: string;
  manualBaselineMinutes: number;
  taoAssistedMinutes: number;
  isEnabled: boolean;
}

export interface OrganizationRoiOverviewDTO {
  from: string;
  to: string;
  currencyCode: string;
  totalCampaigns: number;
  campaignsCreatedInPeriod: number;
  totalCandidateApplications: number;
  resumesScreened: number;
  recommendedCandidates: number;
  assessmentsCompleted: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  missingTokenCount: number;
  aiExpenditure: number;
  missingAiCostCount: number;
  unsupportedCurrencyEventCount: number;
  isCostEstimateComplete: boolean;
  hourlyLabourCost: number;
  estimatedHoursSaved: number;
  labourValueSaved: number;
  estimatedNetValue: number | null;
  estimatedRoiPercentage: number | null;
  activities: unknown[];
}

export interface CampaignsRoiDTO {
  campaignId: string;
  campaignName: string;
  referenceNumber: string;
  status: string;
  numberOfOpenings: number;
  candidateApplications: number;
  resumesScreened: number;
  recommendedCandidates: number;
  invitationsSent: number;
  assessmentsEvaluated: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  aiExpenditure: number;
  missingAiCostCount: number;
  unsupportedCurrencyEventCount: number;
  isCostEstimateComplete: boolean;
  estimatedHoursSaved: number;
  labourValueSaved: number;
  estimatedNetValue: number | null;
  estimatedRoiPercentage: number | null;
  activities: unknown[];
}

export interface campaignOverviewRoiDTO {
  campaignId: string;
  campaignName: string;
  referenceNumber: string;
  status: string;
  numberOfOpenings: number;
  from: string;
  to: string;
  currencyCode: string;
  candidateApplications: number;
  resumesScreened: number;
  recommendedCandidates: number;
  invitationsSent: number;
  assessmentsEvaluated: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  aiExpenditure: number;
  missingAiCostCount: number;
  unsupportedCurrencyEventCount: number;
  isCostEstimateComplete: boolean;
  hourlyLabourCost: number;
  estimatedHoursSaved: number;
  labourValueSaved: number;
  estimatedNetValue: number | null;
  estimatedRoiPercentage: number | null;
  activities: unknown[];
  aiUsageBreakdown: CampaignAiUsageBreakdownDTO[];
}

export interface CampaignAiUsageBreakdownDTO {
  operation: string;
  providerName: string;
  modelName: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  aiExpenditure: number;
  missingAiCostCount: number;
  unsupportedCurrencyEventCount: number;
}

export interface CandidateRoiOverViewDTO {
  candidateApplicationId: string;
  campaignId: string;
  candidateName: string;
  email: string;
  currentCompany: string | null;
  currentLocation: string | null;
  resumeUploadedOn: string;
  from: string;
  to: string;
  currencyCode: string;
  screening: CandidateRoiScreeningDTO;
  assessment: CandidateRoiAssessmentDTO;
  invitations: CandidateRoiInvitationsDTO;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  missingTokenCount: number;
  aiExpenditure: number;
  missingAiCostCount: number;
  unsupportedCurrencyEventCount: number;
  isCostEstimateComplete: boolean;
  hourlyLabourCost: number;
  estimatedHoursSaved: number;
  labourValueSaved: number;
  estimatedNetValue: number | null;
  estimatedRoiPercentage: number | null;
  activities: unknown[];
}

export interface CandidateRoiScreeningDTO {
  wasScreenedInPeriod: boolean;
  lastScreenedOn: string | null;
  latestMatchPercentage: number | null;
  latestIsRecommended: boolean | null;
}

export interface CandidateRoiAssessmentDTO {
  sessionsStarted: number;
  sessionsCompleted: number;
  evaluationsGenerated: number;
  latestScore: number | null;
  latestRecommendation: string | null;
  sessions: CandidateRoiAssessmentSessionDTO[];
}

export interface CandidateRoiAssessmentSessionDTO {
  assessmentSessionId: string;
  status: string;
  startedOn: string;
  completedOn: string | null;
  overallScore: number | null;
  recommendation: string | null;
  evaluatedOn: string | null;
}

export interface CandidateRoiInvitationsDTO {
  totalInvitations: number;
  invitationsSent: number;
  invitationsAccepted: number;
}

export interface CandidateAiUsageDTO {
  page: number;
  pageSize: number;
  totalCount: number;
  items: CandidateAiUsageItemDTO[];
}

export interface CandidateAiUsageItemDTO {
  id: string;
  operation: string;
  providerName: string;
  modelName: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  isEstimated: boolean;
  estimatedCost: number | null;
  costCurrency: string | null;
  durationMilliseconds: number;
  status: number;
  errorCode: string | null;
  occurredAtUtc: string;
}
