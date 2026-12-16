import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AuthStore, HttpLoadingService, NavigationItem } from '@tao/core';
import { TaoLoadingStateComponent, TaoShellComponent, TaoThemeService } from '@tao/ui';

import { AuthService } from './core/auth/auth.service';

@Component({
  imports: [RouterOutlet, TaoShellComponent, TaoLoadingStateComponent],
  selector: 'tao-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly authStore = inject(AuthStore);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly themeService = inject(TaoThemeService);

  protected loadingService = inject(HttpLoadingService);
  readonly loading = this.loadingService.isLoading;

  /** The application shell is rendered for signed-in users only. */
  protected readonly isAuthenticated = this.authStore.isAuthenticated;

  /** Clears the session and returns the user to the login screen. */
  protected async onSignOut(): Promise<void> {
    await this.authService.signOut();

    await this.router.navigate(['/login']);
  }

  protected readonly navigation: NavigationItem[] = [
    {
      label: 'Dashboard',
      route: '/',
      icon: 'dashboard',
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: 'reports',
    },
    {
      label: 'ROI Analytics',
      route: '/roi-analysis',
      icon: 'monitoring',
    },
    {
      label: 'ROI Settings',
      route: '/roi-settings',
      icon: 'settings',
    },
    {
      label: 'Campaigns',
      route: '/campaigns',
      icon: 'campaigns',
      contextRoute: '/campaigns/:campaignId',

      children: [
        {
          label: 'Overview',
          route: '',
          icon: 'campaigns',
        },
        {
          label: 'Job Profile',
          route: 'job-profile',
          icon: 'job-profiles',
        },
        {
          label: 'Hiring Strategy',
          route: 'hiring-strategy',
          icon: 'hiring-strategy',
        },
        {
          label: 'Assessment Strategy',
          route: 'assessment-strategy',
          icon: 'assessments',
        },
        {
          label: 'Resume Imports',
          route: 'resume-imports',
          icon: 'resume-process',
        },
        {
          label: 'Candidates Screening',
          route: 'candidates',
          icon: 'candidates',
        },

        {
          label: 'Assessment Results',
          route: 'assessment-results',
          icon: 'assessment-results',
        },
      ],
    },
  ];
}
