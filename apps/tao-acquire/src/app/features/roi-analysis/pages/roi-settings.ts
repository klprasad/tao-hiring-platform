import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import {
  TaoButtonComponent,
  TaoCardComponent,
  TaoInputComponent,
  TaoPageHeaderComponent,
  TaoSelectComponent,
} from '@tao/ui';
import { RoiAnalysisService } from '../data-access/roi-anlysis.service';
import { BenchmarksDTO, RoiSettingsDTO } from '../models/roi-analysis.models';

type BenchmarkControls = {
  activityCode: FormControl<string>;
  activityName: FormControl<string>;
  manualBaselineMinutes: FormControl<string>;
  taoAssistedMinutes: FormControl<string>;
  isEnabled: FormControl<boolean>;
};

@Component({
  selector: 'tao-roi-settings',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    TaoButtonComponent,
    TaoCardComponent,
    TaoInputComponent,
    TaoPageHeaderComponent,
    TaoSelectComponent,
  ],
  templateUrl: './roi-settings.html',
  styleUrl: './roi-settings.scss',
})
export class RoiSettings implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly roiService = inject(RoiAnalysisService);
  private savedSettings: RoiSettingsDTO | null = null;
  private savedBenchmarks: BenchmarksDTO[] = [];

  readonly activeTab = signal(0);
  readonly settingsLoading = signal(true);
  readonly settingsLoaded = signal(false);
  readonly benchmarksLoading = signal(true);
  readonly settingsSaving = signal(false);
  readonly benchmarksSaving = signal(false);
  readonly settingsError = signal('');
  readonly benchmarksError = signal('');
  readonly settingsMessage = signal('');
  readonly benchmarksMessage = signal('');
  readonly currencyOptions = [
    { code: 'INR', label: 'INR - Indian Rupee (₹)' },
    { code: 'USD', label: 'USD - US Dollar ($)' },
    { code: 'EUR', label: 'EUR - Euro (€)' },
    { code: 'GBP', label: 'GBP - British Pound (£)' },
  ];
  readonly currencyLabel = (option: (typeof this.currencyOptions)[number]): string => option.label;
  readonly currencyValue = (option: (typeof this.currencyOptions)[number]): string => option.code;
  readonly benchmarkForms = signal<FormGroup<BenchmarkControls>[]>([]);

  readonly settingsForm = new FormGroup({
    hourlyLabourCost: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    currencyCode: new FormControl('INR', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  ngOnInit(): void {
    this.loadSettings();
    this.loadBenchmarks();
  }

  setTab(index: number): void {
    this.activeTab.set(index);
  }

  saveSettings(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    const value = this.settingsForm.getRawValue();
    this.settingsSaving.set(true);
    this.settingsError.set('');
    this.settingsMessage.set('');
    this.roiService
      .updateRoiSettings({
        hourlyLabourCost: Number(value.hourlyLabourCost),
        currencyCode: value.currencyCode,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => {
          this.savedSettings = settings ?? {
            id: this.savedSettings?.id ?? '',
            hourlyLabourCost: Number(value.hourlyLabourCost),
            currencyCode: value.currencyCode,
          };
          this.settingsSaving.set(false);
          this.settingsMessage.set('General settings saved.');
        },
        error: (error: unknown) => {
          this.settingsSaving.set(false);
          this.settingsError.set(this.errorMessage(error));
        },
      });
  }

  resetSettings(): void {
    if (!this.savedSettings) return;
    this.settingsForm.reset({
      hourlyLabourCost: String(this.savedSettings.hourlyLabourCost),
      currencyCode: this.savedSettings.currencyCode,
    });
    this.settingsMessage.set('Changes discarded.');
    this.settingsError.set('');
  }

  saveBenchmarks(): void {
    const forms = this.benchmarkForms();
    if (forms.some((form) => form.invalid)) {
      forms.forEach((form) => form.markAllAsTouched());
      return;
    }

    const benchmarks = forms.map((form) => {
      const value = form.getRawValue();
      return {
        activityCode: value.activityCode,
        activityName: value.activityName,
        manualBaselineMinutes: Number(value.manualBaselineMinutes),
        taoAssistedMinutes: Number(value.taoAssistedMinutes),
        isEnabled: value.isEnabled,
      };
    });

    this.benchmarksSaving.set(true);
    this.benchmarksError.set('');
    this.benchmarksMessage.set('');
    this.roiService
      .updateOrgBenchmarks({ benchmarks })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.savedBenchmarks = benchmarks;
          this.benchmarksSaving.set(false);
          this.benchmarksMessage.set('Activity benchmarks saved.');
        },
        error: (error: unknown) => {
          this.benchmarksSaving.set(false);
          this.benchmarksError.set(this.errorMessage(error));
        },
      });
  }

  resetBenchmarks(): void {
    this.setBenchmarkForms(this.savedBenchmarks);
    this.benchmarksMessage.set('Changes discarded.');
    this.benchmarksError.set('');
  }

  private loadSettings(): void {
    this.settingsLoading.set(true);
    this.settingsError.set('');
    this.roiService
      .getRoiSettings()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (settings) => {
          this.savedSettings = settings;
          this.settingsLoaded.set(true);
          this.settingsForm.reset({
            hourlyLabourCost: String(settings.hourlyLabourCost),
            currencyCode: settings.currencyCode,
          });
          this.settingsLoading.set(false);
        },
        error: (error: unknown) => {
          this.settingsError.set(this.errorMessage(error));
          this.settingsLoading.set(false);
        },
      });
  }

  private loadBenchmarks(): void {
    this.benchmarksLoading.set(true);
    this.benchmarksError.set('');
    this.roiService
      .getOrgBenchmarks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (benchmarks) => {
          this.savedBenchmarks = benchmarks;
          this.setBenchmarkForms(benchmarks);
          this.benchmarksLoading.set(false);
        },
        error: (error: unknown) => {
          this.benchmarksError.set(this.errorMessage(error));
          this.benchmarksLoading.set(false);
        },
      });
  }

  private setBenchmarkForms(benchmarks: BenchmarksDTO[]): void {
    this.benchmarkForms.set(
      benchmarks.map(
        (benchmark) =>
          new FormGroup<BenchmarkControls>({
            activityCode: new FormControl(benchmark.activityCode, { nonNullable: true }),
            activityName: new FormControl(benchmark.activityName, { nonNullable: true }),
            manualBaselineMinutes: new FormControl(String(benchmark.manualBaselineMinutes), {
              nonNullable: true,
              validators: [Validators.required, Validators.min(0)],
            }),
            taoAssistedMinutes: new FormControl(String(benchmark.taoAssistedMinutes), {
              nonNullable: true,
              validators: [Validators.required, Validators.min(0)],
            }),
            isEnabled: new FormControl(benchmark.isEnabled, { nonNullable: true }),
          }),
      ),
    );
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'The API request failed.';
  }
}
