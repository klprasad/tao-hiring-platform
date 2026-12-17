import {
  DestroyRef,
  Component,
  computed,
  inject,
  OnInit,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { catchError, distinctUntilChanged, finalize, forkJoin, of, startWith } from 'rxjs';
import {
  TaoButtonComponent,
  TaoCardComponent,
  TaoDataTableComponent,
  TaoEmptyStateComponent,
  TaoInputComponent,
  TaoPageHeaderComponent,
  TaoSelectComponent,
  TaoTableColumn,
  TaoTableConfig,
} from '@tao/ui';
import { RoiAnalysisService } from '../data-access/roi-anlysis.service';
import {
  CampaignAiUsageBreakdownDTO,
  CampaignsRoiDTO,
  campaignOverviewRoiDTO,
  CandidateAiUsageItemDTO,
  CandidateRoiOverViewDTO,
  OrganizationRoiOverviewDTO,
} from '../models/roi-analysis.models';

interface DateRangeOption {
  key: string;
  label: string;
  from: string;
  to: string;
}

function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatRangeDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function createDateRanges(today: Date): DateRangeOption[] {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const threeMonthsAgoMonth = end.getMonth() - 3;
  const threeMonthsAgoLastDay = new Date(end.getFullYear(), threeMonthsAgoMonth + 1, 0).getDate();
  const threeMonthsAgo = new Date(
    end.getFullYear(),
    threeMonthsAgoMonth,
    Math.min(end.getDate(), threeMonthsAgoLastDay),
  );
  const monthStart = new Date(end.getFullYear(), end.getMonth(), 1);
  const daysSinceMonday = (end.getDay() + 6) % 7;
  const weekStart = new Date(end.getFullYear(), end.getMonth(), end.getDate() - daysSinceMonday);
  const yesterday = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);

  return [
    { key: 'last-3-months', name: 'Last 3 months', from: threeMonthsAgo, to: end },
    { key: 'current-month', name: 'Current month', from: monthStart, to: end },
    { key: 'current-week', name: 'Current week', from: weekStart, to: end },
    { key: 'yesterday', name: 'Yesterday', from: yesterday, to: yesterday },
    { key: 'today', name: 'Today', from: end, to: end },
  ].map(({ key, name, from, to }) => ({
    key,
    label: `${name} (${formatRangeDate(from)}${from.getTime() === to.getTime() ? '' : ` - ${formatRangeDate(to)}`})`,
    from: toLocalIsoDate(from),
    to: toLocalIsoDate(to),
  }));
}

interface ActivityRoiRow {
  activity: string;
  count: string;
  hoursSaved: string;
  labourValue: string;
  aiCost: string;
}

interface CandidateTimelineEvent {
  title: string;
  detail: string;
  occurredAt: string;
  icon: string;
  tone: 'violet' | 'blue' | 'green' | 'amber';
}

interface AssessmentSessionRow {
  sessionId: string;
  status: string;
  startedOn: string;
  completedOn: string;
  score: string;
  recommendation: string;
}

@Component({
  selector: 'tao-roi-analysis',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    TaoButtonComponent,
    TaoCardComponent,
    TaoDataTableComponent,
    TaoEmptyStateComponent,
    TaoInputComponent,
    TaoPageHeaderComponent,
    TaoSelectComponent,
  ],
  templateUrl: './roi-analysis.html',
  styleUrl: './roi-analysis.scss',
})
export class RoiAnalysis implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly roiService = inject(RoiAnalysisService);
  private readonly candidateApplicationId = '01a27d26-6cdf-7831-8324-6393cc85a273';

  readonly dateRanges = createDateRanges(new Date());
  readonly selectedRange = new FormControl(this.dateRanges[0].key, { nonNullable: true });
  readonly rangeLabel = (option: DateRangeOption): string => option.label;
  readonly rangeValue = (option: DateRangeOption): string => option.key;
  readonly tabs = [
    'Organisation Overview',
    'Campaign Comparison',
    'Campaign Details',
    'Candidate ROI',
  ];
  readonly candidateTabs = ['Overview', 'AI Usage Timeline', 'Assessments', 'Details'];
  readonly activeTab = signal(0);
  readonly activeCandidateTab = signal(0);

  readonly organization = signal<OrganizationRoiOverviewDTO | null>(null);
  readonly organizationLoading = signal(true);
  readonly organizationError = signal('');
  readonly campaigns = signal<CampaignsRoiDTO[]>([]);
  readonly campaignsLoading = signal(true);
  readonly campaignsError = signal('');
  readonly campaignSearch = signal('');
  readonly selectedCampaignId = signal('');
  readonly campaignDetail = signal<campaignOverviewRoiDTO | null>(null);
  readonly campaignDetailLoading = signal(false);
  readonly campaignDetailError = signal('');
  readonly selectedCampaignControl = new FormControl('', { nonNullable: true });
  readonly campaignOptionLabel = (campaign: CampaignsRoiDTO): string =>
    `${campaign.campaignName} · ${campaign.referenceNumber}`;
  readonly campaignOptionValue = (campaign: CampaignsRoiDTO): string => campaign.campaignId;
  readonly candidate = signal<CandidateRoiOverViewDTO | null>(null);
  readonly candidateUsage = signal<CandidateAiUsageItemDTO[]>([]);
  readonly candidateLoading = signal(true);
  readonly candidateError = signal('');
  readonly usageError = signal('');

  readonly metrics = computed(() => {
    const data = this.organization();
    if (!data) return [];

    return [
      {
        label: 'Total campaigns',
        value: this.formatNumber(data.totalCampaigns),
        note: `${this.formatNumber(data.campaignsCreatedInPeriod)} created in period`,
        icon: 'work_outline',
        tone: 'violet',
      },
      {
        label: 'Candidate applications',
        value: this.formatNumber(data.totalCandidateApplications),
        note: 'In selected period',
        icon: 'groups',
        tone: 'blue',
      },
      {
        label: 'Resumes screened',
        value: this.formatNumber(data.resumesScreened),
        note: `${this.percentOf(data.resumesScreened, data.totalCandidateApplications)} of applications`,
        icon: 'find_in_page',
        tone: 'green',
      },
      {
        label: 'Recommended',
        value: this.formatNumber(data.recommendedCandidates),
        note: `${this.percentOf(data.recommendedCandidates, data.resumesScreened)} of screened`,
        icon: 'thumb_up_alt',
        tone: 'mint',
      },
      {
        label: 'Assessments completed',
        value: this.formatNumber(data.assessmentsCompleted),
        note: 'In selected period',
        icon: 'task_alt',
        tone: 'amber',
      },
    ];
  });

  readonly campaignComparisonMetrics = computed(() => {
    const rows = this.campaigns();
    const applications = rows.reduce((total, row) => total + row.candidateApplications, 0);
    const hoursSaved = rows.reduce((total, row) => total + row.estimatedHoursSaved, 0);
    const aiCost = rows.reduce((total, row) => total + row.aiExpenditure, 0);
    const labourValue = rows.reduce((total, row) => total + row.labourValueSaved, 0);
    const netValue = rows.reduce((total, row) => total + (row.estimatedNetValue ?? 0), 0);
    return [
      {
        label: 'Active campaigns',
        value: this.formatNumber(rows.length),
        icon: 'work_outline',
        tone: 'violet',
      },
      {
        label: 'Total applications',
        value: this.formatNumber(applications),
        icon: 'groups',
        tone: 'blue',
      },
      {
        label: 'Total hours saved',
        value: `${this.formatNumber(hoursSaved)} h`,
        icon: 'schedule',
        tone: 'green',
      },
      {
        label: 'AI expenditure',
        value: this.formatCurrency(aiCost),
        icon: 'memory',
        tone: 'amber',
      },
      {
        label: 'Estimated ROI',
        value: aiCost > 0 ? `${this.formatNumber((netValue / aiCost) * 100)}%` : 'Unavailable',
        icon: 'trending_up',
        tone: 'mint',
      },
    ];
  });

  readonly campaignActivityRows = computed(() =>
    (this.campaignDetail()?.activities ?? []).map((activity, index) =>
      this.toActivityRow(activity, index, this.campaignDetail()?.currencyCode),
    ),
  );

  readonly activityRows = computed(() =>
    (this.organization()?.activities ?? []).map((activity, index) =>
      this.toActivityRow(activity, index),
    ),
  );

  readonly activityColumns: TaoTableColumn<ActivityRoiRow>[] = [
    { key: 'activity', label: 'Activity', width: '26%', wrap: true },
    { key: 'count', label: 'Count', width: '12%', align: 'right', wrap: true },
    { key: 'hoursSaved', label: 'Hours saved', width: '17%', align: 'right', wrap: true },
    { key: 'labourValue', label: 'Labour value', width: '24%', align: 'right', wrap: true },
    { key: 'aiCost', label: 'AI cost', width: '21%', align: 'right', wrap: true },
  ];

  readonly campaignColumns: TaoTableColumn<CampaignsRoiDTO>[] = [
    {
      key: 'campaignName',
      label: 'Campaign',
      formatter: (value, row) => `${String(value)} · ${row.referenceNumber}`,
    },
    { key: 'candidateApplications', label: 'Applications', align: 'right' },
    { key: 'resumesScreened', label: 'Screened', align: 'right' },
    { key: 'recommendedCandidates', label: 'Recommended', align: 'right' },
    { key: 'assessmentsEvaluated', label: 'Assessments', align: 'right' },
    {
      key: 'estimatedHoursSaved',
      label: 'Hours saved',
      align: 'right',
      formatter: (value) => `${this.formatNumber(typeof value === 'number' ? value : null)} h`,
    },
    {
      key: 'aiExpenditure',
      label: 'AI cost',
      align: 'right',
      formatter: (value) => this.formatCurrency(typeof value === 'number' ? value : null),
    },
    {
      key: 'estimatedNetValue',
      label: 'Net value',
      align: 'right',
      formatter: (value) => this.formatCurrency(typeof value === 'number' ? value : null),
    },
    {
      key: 'estimatedRoiPercentage',
      label: 'ROI',
      align: 'right',
      formatter: (value) =>
        typeof value === 'number' ? `${this.formatNumber(value)}%` : 'Unavailable',
    },
  ];

  readonly campaignTable: TaoTableConfig = {
    pageSize: 5,
    pageSizeOptions: [5, 10, 25],
    density: 'compact',
    rowHover: true,
    filterable: true,
    showFirstLastButtons: true,
  };

  private readonly campaignProviderModelCell = viewChild<TemplateRef<unknown>>(
    'campaignProviderModelCell',
  );
  private readonly campaignTokensCell = viewChild<TemplateRef<unknown>>('campaignTokensCell');

  readonly campaignUsageColumns = computed<TaoTableColumn<CampaignAiUsageBreakdownDTO>[]>(() => [
    { key: 'operation', label: 'Operation', width: '19%', wrap: true },
    {
      key: 'providerName',
      label: 'Provider / model',
      width: '40%',
      type: 'custom',
      template: this.campaignProviderModelCell(),
      wrap: true,
    },
    {
      key: 'totalTokens',
      label: 'Tokens',
      width: '22%',
      type: 'custom',
      template: this.campaignTokensCell(),
      wrap: true,
    },
    {
      key: 'aiExpenditure',
      label: 'AI cost',
      width: '19%',
      align: 'right',
      wrap: true,
      formatter: (value) =>
        this.formatCurrency(
          typeof value === 'number' ? value : null,
          this.campaignDetail()?.currencyCode,
          6,
        ),
    },
  ]);

  readonly usageColumns: TaoTableColumn<CandidateAiUsageItemDTO>[] = [
    { key: 'occurredAtUtc', label: 'Occurred at', width: '190px' },
    { key: 'operation', label: 'Operation' },
    { key: 'providerName', label: 'Provider' },
    { key: 'modelName', label: 'Model' },
    { key: 'inputTokens', label: 'Input', align: 'right' },
    { key: 'outputTokens', label: 'Output', align: 'right' },
    { key: 'totalTokens', label: 'Total tokens', align: 'right' },
    {
      key: 'estimatedCost',
      label: 'Cost',
      align: 'right',
      formatter: (value, row) =>
        typeof value !== 'number'
          ? 'Unavailable'
          : this.formatCurrency(value, row.costCurrency ?? 'USD', 6),
    },
    {
      key: 'durationMilliseconds',
      label: 'Duration',
      align: 'right',
      formatter: (value) => `${this.formatNumber(typeof value === 'number' ? value : null)} ms`,
    },
    {
      key: 'isEstimated',
      label: 'Estimated',
      align: 'right',
      formatter: (value) => (value === true ? 'Yes' : value === false ? 'No' : 'Unavailable'),
    },
    { key: 'status', label: 'Status', align: 'right' },
  ];

  readonly compactTable: TaoTableConfig = { pagination: false, density: 'compact', rowHover: true };
  readonly usageTable: TaoTableConfig = {
    pageSize: 10,
    pageSizeOptions: [10, 25, 50],
    density: 'compact',
    rowHover: true,
  };

  readonly assessmentColumns: TaoTableColumn<AssessmentSessionRow>[] = [
    { key: 'sessionId', label: 'Assessment session', maxLength: 14 },
    { key: 'status', label: 'Status', type: 'status' },
    { key: 'startedOn', label: 'Started' },
    { key: 'completedOn', label: 'Completed' },
    { key: 'score', label: 'Score', align: 'right' },
    { key: 'recommendation', label: 'Recommendation' },
  ];

  readonly assessmentRows = computed<AssessmentSessionRow[]>(() =>
    (this.candidate()?.assessment.sessions ?? []).map((session) => ({
      sessionId: session.assessmentSessionId,
      status: session.status,
      startedOn: this.formatDate(session.startedOn),
      completedOn: this.formatDate(session.completedOn),
      score:
        session.overallScore === null ? 'Unavailable' : this.formatNumber(session.overallScore),
      recommendation: session.recommendation ?? 'Unavailable',
    })),
  );

  readonly candidateTimeline = computed<CandidateTimelineEvent[]>(() => {
    const data = this.candidate();
    if (!data) return [];

    const events: CandidateTimelineEvent[] = [
      {
        title: 'Resume uploaded',
        detail: 'Candidate resume added to the application',
        occurredAt: data.resumeUploadedOn,
        icon: 'description',
        tone: 'violet',
      },
    ];

    if (data.screening.wasScreenedInPeriod && data.screening.lastScreenedOn) {
      events.push({
        title: 'Resume screened',
        detail:
          data.screening.latestMatchPercentage === null
            ? 'Match percentage unavailable'
            : `${data.screening.latestMatchPercentage}% match`,
        occurredAt: data.screening.lastScreenedOn,
        icon: 'find_in_page',
        tone: 'blue',
      });
    }

    for (const session of data.assessment.sessions) {
      events.push({
        title: 'Assessment session started',
        detail: session.status,
        occurredAt: session.startedOn,
        icon: 'fact_check',
        tone: 'amber',
      });
      if (session.completedOn) {
        events.push({
          title: 'Assessment completed',
          detail: session.recommendation ?? 'Evaluation completed',
          occurredAt: session.completedOn,
          icon: 'task_alt',
          tone: 'green',
        });
      }
    }

    return events.sort(
      (left, right) => new Date(left.occurredAt).getTime() - new Date(right.occurredAt).getTime(),
    );
  });

  ngOnInit(): void {
    this.selectedCampaignControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((campaignId) => {
        this.selectedCampaignId.set(campaignId);
        if (campaignId) this.loadCampaignDetail(campaignId);
      });
    this.selectedRange.valueChanges
      .pipe(
        startWith(this.selectedRange.value),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((key) => this.loadPeriod(key));
  }

  setTab(index: number): void {
    this.activeTab.set(index);
    if (index === 2 && this.selectedCampaignId() && !this.campaignDetail()) {
      this.loadCampaignDetail(this.selectedCampaignId());
    }
  }

  setCampaignSearch(value: string): void {
    this.campaignSearch.set(value);
  }

  openCampaignDetails(campaign: CampaignsRoiDTO): void {
    this.selectedCampaignId.set(campaign.campaignId);
    this.selectedCampaignControl.setValue(campaign.campaignId, { emitEvent: false });
    this.activeTab.set(2);
    this.loadCampaignDetail(campaign.campaignId);
  }

  setCandidateTab(index: number): void {
    this.activeCandidateTab.set(index);
  }

  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return 'Unavailable';
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
  }

  formatCurrency(
    value: number | null | undefined,
    currency = this.organization()?.currencyCode ?? 'USD',
    maximumFractionDigits = 2,
  ): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return 'Unavailable';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        maximumFractionDigits,
      }).format(value);
    } catch {
      return `${this.formatNumber(value)} ${currency}`;
    }
  }

  percentOf(part: number, total: number): string {
    return total > 0 ? `${Math.round((part / total) * 100)}%` : 'Unavailable';
  }

  formatDate(value: string | null): string {
    if (!value) return 'Unavailable';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }

  recommendationLabel(value: boolean | null): string {
    if (value === null) return 'Unavailable';
    return value ? 'Recommended' : 'Not recommended';
  }

  exportReport(): void {
    const data = this.organization();
    if (!data) return;

    const rows: (string | number)[][] = [
      ['Metric', 'Value'],
      ['From', data.from],
      ['To', data.to],
      ['Currency', data.currencyCode],
      ['Total campaigns', data.totalCampaigns],
      ['Campaigns created in period', data.campaignsCreatedInPeriod],
      ['Candidate applications', data.totalCandidateApplications],
      ['Resumes screened', data.resumesScreened],
      ['Recommended candidates', data.recommendedCandidates],
      ['Assessments completed', data.assessmentsCompleted],
      ['Total tokens', data.totalTokens],
      ['AI expenditure', data.aiExpenditure],
      ['Labour value saved', data.labourValueSaved],
      ['Estimated net value', data.estimatedNetValue ?? 'Unavailable'],
      ['Estimated ROI percentage', data.estimatedRoiPercentage ?? 'Unavailable'],
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recruitment-roi.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  private loadPeriod(key: string): void {
    const range = this.dateRanges.find((option) => option.key === key) ?? this.dateRanges[0];
    this.organization.set(null);
    this.organizationError.set('');
    this.organizationLoading.set(true);
    this.roiService
      .getOrgRoiOverview(range.from, range.to)
      .pipe(
        finalize(() => this.organizationLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.organization.set(data),
        error: (error: unknown) => this.organizationError.set(this.errorMessage(error)),
      });

    this.campaigns.set([]);
    this.campaignsError.set('');
    this.campaignsLoading.set(true);
    this.campaignDetail.set(null);
    this.campaignDetailError.set('');
    this.roiService
      .getCampaignsRoiOverview(range.from, range.to)
      .pipe(
        finalize(() => this.campaignsLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (rows) => {
          this.campaigns.set(rows);
          const selected =
            rows.find((row) => row.campaignId === this.selectedCampaignId()) ?? rows[0];
          this.selectedCampaignId.set(selected?.campaignId ?? '');
          this.selectedCampaignControl.setValue(selected?.campaignId ?? '', { emitEvent: false });
          if (this.activeTab() === 2 && selected) this.loadCampaignDetail(selected.campaignId);
        },
        error: (error: unknown) => this.campaignsError.set(this.errorMessage(error)),
      });

    this.candidate.set(null);
    this.candidateUsage.set([]);
    this.candidateError.set('');
    this.usageError.set('');
    this.candidateLoading.set(true);
    forkJoin({
      candidate: this.roiService
        .getCandidateRoiOverview(this.candidateApplicationId, range.from, range.to)
        .pipe(
          catchError((error: unknown) => {
            this.candidateError.set(this.errorMessage(error));
            return of(null);
          }),
        ),
      usage: this.roiService
        .getCandidateAiUsage(this.candidateApplicationId, range.from, range.to, 1, 100)
        .pipe(
          catchError((error: unknown) => {
            this.usageError.set(this.errorMessage(error));
            return of(null);
          }),
        ),
    })
      .pipe(
        finalize(() => this.candidateLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ candidate, usage }) => {
        this.candidate.set(candidate);
        this.candidateUsage.set(usage?.items ?? []);
      });
  }

  private assessmentStatus(data: CandidateRoiOverViewDTO): string {
    const latestSession = data.assessment.sessions[0];
    if (latestSession) return latestSession.status;
    return data.assessment.sessionsStarted > 0 ? 'Started' : 'Not started';
  }

  private toActivityRow(value: unknown, index: number, currency?: string): ActivityRoiRow {
    const record = this.asRecord(value);
    return {
      activity:
        this.firstString(record, ['activityName', 'activityCode', 'activity', 'name']) ??
        `Activity ${index + 1}`,
      count: this.firstValue(record, ['count', 'totalCount']) ?? 'Unavailable',
      hoursSaved: this.firstValue(record, ['hoursSaved', 'estimatedHoursSaved']) ?? 'Unavailable',
      labourValue: this.firstCurrency(
        record,
        ['labourValue', 'labourValueSaved'],
        currency ?? this.organization()?.currencyCode,
      ),
      aiCost: this.firstCurrency(
        record,
        ['aiCost', 'aiExpenditure', 'estimatedCost'],
        currency ?? this.organization()?.currencyCode,
      ),
    };
  }

  private loadCampaignDetail(campaignId: string): void {
    const range =
      this.dateRanges.find((option) => option.key === this.selectedRange.value) ??
      this.dateRanges[0];
    this.campaignDetail.set(null);
    this.campaignDetailError.set('');
    this.campaignDetailLoading.set(true);
    this.roiService
      .getCampaignRoiOverview(campaignId, range.from, range.to)
      .pipe(
        finalize(() => this.campaignDetailLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.campaignDetail.set(data),
        error: (error: unknown) => this.campaignDetailError.set(this.errorMessage(error)),
      });
  }

  private firstString(record: Record<string, unknown>, keys: string[]): string | null {
    for (const key of keys) if (typeof record[key] === 'string') return record[key] as string;
    return null;
  }

  private firstValue(record: Record<string, unknown>, keys: string[]): string | null {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'number' && Number.isFinite(value)) return this.formatNumber(value);
      if (typeof value === 'string') return value;
    }
    return null;
  }

  private firstCurrency(
    record: Record<string, unknown>,
    keys: string[],
    currency?: string,
  ): string {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'number') return this.formatCurrency(value, currency);
      if (typeof value === 'string') return value;
    }
    return 'Unavailable';
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'The API request failed.';
  }
}
