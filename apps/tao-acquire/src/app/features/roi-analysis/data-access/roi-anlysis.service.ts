import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from '@tao/core';
import {
  BenchmarksDTO,
  CandidateAiUsageDTO,
  OrganizationRoiOverviewDTO,
  CandidateRoiOverViewDTO,
  RoiSettingsDTO,
  updateOrgBenchmarksDTO,
  updateRoiSettingsDTO,
  CampaignsRoiDTO,
  campaignOverviewRoiDTO,
} from '../models/roi-analysis.models';

@Injectable({ providedIn: 'root' })
export class RoiAnalysisService {
  private readonly api = inject(ApiClientService);

  getRoiSettings(): Observable<RoiSettingsDTO> {
    return this.api.get<RoiSettingsDTO>('/api/roi/settings');
  }

  updateRoiSettings(request: updateRoiSettingsDTO): Observable<RoiSettingsDTO> {
    return this.api.put<RoiSettingsDTO, updateRoiSettingsDTO>('/api/roi/settings', request);
  }

  getOrgBenchmarks(): Observable<BenchmarksDTO[]> {
    return this.api.get<BenchmarksDTO[]>('/api/roi/benchmarks');
  }

  updateOrgBenchmarks(request: updateOrgBenchmarksDTO): Observable<unknown> {
    return this.api.put<unknown, updateOrgBenchmarksDTO>('/api/roi/benchmarks', request);
  }

  getOrgRoiOverview(fromDate: string, toDate: string): Observable<OrganizationRoiOverviewDTO> {
    const query = new URLSearchParams({ from: fromDate, to: toDate });
    return this.api.get<OrganizationRoiOverviewDTO>(`/api/roi/overview?${query.toString()}`);
  }
  getCandidateRoiOverview(
    candidateApplicationId: string,
    fromDate: string,
    toDate: string,
  ): Observable<CandidateRoiOverViewDTO> {
    const query = new URLSearchParams({ from: fromDate, to: toDate });
    return this.api.get<CandidateRoiOverViewDTO>(
      `/api/roi/candidates/${encodeURIComponent(candidateApplicationId)}?${query.toString()}`,
    );
  }
  getCandidateAiUsage(
    candidateApplicationId: string,
    fromDate: string,
    toDate: string,
    pageNo: number,
    pageSize: number,
  ): Observable<CandidateAiUsageDTO> {
    const query = new URLSearchParams({
      from: fromDate,
      to: toDate,
      page: String(pageNo),
      pageSize: String(pageSize),
    });
    return this.api.get<CandidateAiUsageDTO>(
      `/api/roi/candidates/${encodeURIComponent(candidateApplicationId)}/ai-usage?${query.toString()}`,
    );
  }
  getCampaignRoiOverview(
    campaignId: string,
    fromDate: string,
    toDate: string,
  ): Observable<campaignOverviewRoiDTO> {
    const query = new URLSearchParams({
      from: fromDate,
      to: toDate,
    });
    return this.api.get<campaignOverviewRoiDTO>(
      `/api/campaigns/${encodeURIComponent(campaignId)}/roi?${query.toString()}`,
    );
  }
  getCampaignsRoiOverview(fromDate: string, toDate: string): Observable<CampaignsRoiDTO[]> {
    const query = new URLSearchParams({ from: fromDate, to: toDate });
    return this.api.get<CampaignsRoiDTO[]>(`/api/campaigns/roi?${query.toString()}`);
  }
}
