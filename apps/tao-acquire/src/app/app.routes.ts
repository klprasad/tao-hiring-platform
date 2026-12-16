import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';

export const routes: Routes = [
  /**
   * Public entry screen. Every other route is guarded by `authGuard`, so an
   * unauthenticated visitor always lands here first; `guestGuard` keeps
   * signed-in users away from it.
   */
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/login/pages/acquire-login').then((module) => module.AcquireLogin),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard').then((module) => module.Dashboard),
  },
  {
    path: 'campaigns',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/campaigns/pages/campaign-list/campaign-list').then(
            (m) => m.CampaignListComponent,
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./features/campaigns/pages/campaign-create/campaign-create').then(
            (m) => m.CampaignCreateComponent,
          ),
      },
      {
        path: ':campaignId',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/campaigns/pages/campaign-overview/campaign-overview').then(
                (m) => m.CampaignOverview,
              ),
          },
          {
            path: 'job-profile',
            loadComponent: () =>
              import('./features/job-profile/pages/job-profile-overview/job-profile-overview').then(
                (m) => m.JobProfileOverview,
              ),
          },
          {
            path: 'job-profile-create',
            loadComponent: () =>
              import('./features/job-profile/pages/job-profile-create/job-profile-create').then(
                (m) => m.JobProfileCreateComponent,
              ),
          },
          {
            path: 'job-profile/:id',
            loadComponent: () =>
              import('./features/job-profile/pages/job-profile-edit/job-profile-edit').then(
                (m) => m.JobProfileEditComponent,
              ),
          },
          {
            path: 'hiring-strategy',
            loadComponent: () =>
              import('./features/hiring-strategy/pages/hiring-strategy').then(
                (m) => m.HiringStrategy,
              ),
          },
          {
            path: 'hiring-strategy-create',
            loadComponent: () =>
              import('./features/hiring-strategy/pages/hiring-strategy-create/hiring-strategy-create').then(
                (m) => m.HiringStrategyCreate,
              ),
          },
          {
            path: 'assessment-strategy',
            loadComponent: () =>
              import('./features/assessments/pages/assessment-overview/assessment-overview').then(
                (m) => m.AssessmentOverview,
              ),
          },
          {
            path: 'candidates',
            loadComponent: () =>
              import('./features/candidates/pages/candidates').then((m) => m.Candidates),
          },
          {
            path: 'resume-imports',
            loadComponent: () =>
              import('./features/resume-process/pages/resume-process').then((m) => m.ResumeProcess),
          },
          {
            path: 'assessment-results',
            loadComponent: () =>
              import('./features/assessment-results/pages/assessment-result-overview/assessment-result-overview').then(
                (m) => m.AssessmentResultOverview,
              ),
          },
        ],
      },
    ],
  },
  {
    path: 'reports',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/reports/pages/reports').then((module) => module.Reports),
  },
  {
    path: 'roi-analysis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/roi-analysis/pages/roi-analysis').then((module) => module.RoiAnalysis),
  },
  {
    path: 'roi-settings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/roi-analysis/pages/roi-settings').then((module) => module.RoiSettings),
  },
  {
    path: 'no-access',
    loadComponent: () => import('./features/no-access/no-access').then((m) => m.NoAccess),
  },
  { path: '**', redirectTo: '' },
];
