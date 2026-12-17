import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { CampaignStatus, CampaignVm, mapCampaignDtoToVm } from '../../models/campaign.model';
import {
  TaoButtonComponent,
  TaoDataTableComponent,
  TaoEmptyStateComponent,
  TaoTableColumn,
  TaoTableConfig,
} from '@tao/ui';
import { CampaignService } from '../../data-access/campaign.service';

@Component({
  selector: 'tao-campaign-list',
  imports: [
    FormsModule,
    TaoButtonComponent,
    TaoDataTableComponent,
    TaoEmptyStateComponent,
    MatIconModule,
  ],
  templateUrl: './campaign-list.html',
  styleUrl: './campaign-list.scss',
})
export class CampaignListComponent {
  private readonly router = inject(Router);
  private readonly campaignService = inject(CampaignService);

  readonly searchTerm = signal('');
  readonly campaigns = signal<CampaignVm[]>([]);

  readonly columns: TaoTableColumn<CampaignVm>[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'referenceNumber', label: 'Reference Number', sortable: true },
    { key: 'hiringManagerName', label: 'Hiring Manager', sortable: true },
    { key: 'recruiterName', label: 'Recruiter', sortable: false },
    { key: 'numberOfOpenings', label: 'Openings', sortable: true, align: 'center', type: 'number' },
    { key: 'status', label: 'Status', sortable: true, type: 'status' },
    {
      key: 'createdOn',
      label: 'Created On',
      sortable: true,
      type: 'date',
      formatter: (value) => {
        if (typeof value !== 'string') return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime())
          ? value
          : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date);
      },
    },
  ];

  readonly tableConfig: TaoTableConfig = {
    sortable: true,
    sortMode: 'client',
    pagination: true,
    paginationMode: 'client',
    pageSize: 10,
    pageSizeOptions: [10, 25, 50],
    showFirstLastButtons: true,
    rowHover: true,
    selectable: false,
    stickyHeader: true,
    density: 'comfortable',
  };

  readonly filteredCampaigns = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    if (!search) return this.campaigns();

    return this.campaigns().filter((campaign) =>
      [
        campaign.name,
        campaign.referenceNumber,
        campaign.hiringManagerName,
        campaign.recruiterName,
      ].some((value) => value?.toLowerCase().includes(search)),
    );
  });

  readonly campaignSummary = computed(() => ({
    count: this.campaigns().length,
    openings: this.campaigns().reduce((total, campaign) => total + campaign.numberOfOpenings, 0),
    ready: this.campaigns().filter(
      (campaign) =>
        campaign.status === CampaignStatus.Ready ||
        String(campaign.status).toLowerCase() === 'ready',
    ).length,
  }));

  ngOnInit(): void {
    this.loadCampaigns();
  }

  loadCampaigns(): void {
    this.campaignService.getAllCampaigns().subscribe((campaigns) => {
      this.campaigns.set(campaigns.map(mapCampaignDtoToVm));
    });
  }

  createCampaign(): void {
    this.router.navigate(['/campaigns/create']);
  }

  onSearchInput(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  onRowClick(event: { row: CampaignVm }): void {
    this.router.navigate(['/campaigns', event.row.id]);
  }
}
