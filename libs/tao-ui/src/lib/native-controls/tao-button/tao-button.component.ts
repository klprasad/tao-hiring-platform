import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

export type TaoButtonAppearance = 'filled' | 'outlined' | 'text' | 'icon';

export type TaoButtonColor = 'primary' | 'accent' | 'warn' | 'basic';

export type TaoButtonSize = 'small' | 'medium' | 'large';

export type TaoButtonType = 'button' | 'submit' | 'reset';

const BUTTON_SIZE_CLASSES: Record<TaoButtonSize, string> = {
  small: '!h-[34px] !min-h-[34px] !px-3 !text-xs !rounded-[9px]',
  medium: '!h-[40px] !min-h-[40px] !px-4 !text-[13px] !rounded-[10px]',
  large: '!h-[46px] !min-h-[46px] !px-5 !text-sm !rounded-[11px]',
};

const BUTTON_ICON_SIZE_CLASSES: Record<TaoButtonSize, string> = {
  small: '!size-[34px] !min-h-[34px] !p-0',
  medium: '!size-[40px] !min-h-[40px] !p-0',
  large: '!size-[46px] !min-h-[46px] !p-0',
};

const BUTTON_VARIANT_CLASSES: Record<TaoButtonAppearance, Record<TaoButtonColor, string>> = {
  filled: {
    primary:
      '!border !border-solid !border-transparent !bg-[linear-gradient(135deg,#6366f1_0%,#7c3aed_100%)] !text-white !shadow-[0_6px_16px_-6px_rgba(79,70,229,0.45)] hover:!brightness-105 hover:!shadow-[0_10px_22px_-8px_rgba(79,70,229,0.55)] active:!brightness-95',
    accent:
      '!border !border-solid !border-amber-600 !bg-amber-600 !text-white !shadow-[0_4px_12px_-4px_rgba(217,119,6,0.4)] hover:!border-amber-700 hover:!bg-amber-700',
    warn: '!border !border-solid !border-[#dc2626] !bg-[#dc2626] !text-white !shadow-[0_4px_12px_-4px_rgba(220,38,38,0.4)] hover:!border-[#b91c1c] hover:!bg-[#b91c1c]',
    basic:
      '!border !border-solid !border-slate-800 !bg-slate-900 !text-white !shadow-sm hover:!border-slate-900 hover:!bg-slate-800',
  },
  outlined: {
    primary:
      '!border !border-solid !border-[#c7d2fe] !bg-white !text-[#3730a3] !shadow-none hover:!border-[#818cf8] hover:!bg-[#eef2ff]',
    accent:
      '!border !border-solid !border-amber-300 !bg-white !text-amber-800 !shadow-none hover:!border-amber-500 hover:!bg-amber-50',
    warn: '!border !border-solid !border-rose-200 !bg-white !text-rose-700 !shadow-none hover:!border-rose-400 hover:!bg-rose-50',
    basic:
      '!border !border-solid !border-tao-border-strong !bg-white !text-slate-700 !shadow-none hover:!border-slate-400 hover:!bg-slate-50 hover:!text-slate-900',
  },
  text: {
    primary:
      '!border !border-solid !border-transparent !bg-transparent !text-[#4338ca] !shadow-none hover:!bg-[#eef2ff]',
    accent:
      '!border !border-solid !border-transparent !bg-transparent !text-amber-800 !shadow-none hover:!bg-amber-50',
    warn: '!border !border-solid !border-transparent !bg-transparent !text-rose-700 !shadow-none hover:!bg-rose-50',
    basic:
      '!border !border-solid !border-transparent !bg-transparent !text-slate-600 !shadow-none hover:!bg-slate-100 hover:!text-slate-900',
  },
  icon: {
    primary:
      '!border !border-solid !border-[#c7d2fe] !bg-white !text-[#4338ca] !shadow-none hover:!border-[#818cf8] hover:!bg-[#eef2ff]',
    accent:
      '!border !border-solid !border-amber-200 !bg-white !text-amber-800 !shadow-none hover:!border-amber-400 hover:!bg-amber-50',
    warn: '!border !border-solid !border-rose-200 !bg-white !text-rose-700 !shadow-none hover:!border-rose-400 hover:!bg-rose-50',
    basic: 'tao-icon-basic !shadow-none',
  },
};

@Component({
  selector: 'tao-button',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  host: {
    class: 'inline-flex align-middle',
    '[class.flex]': 'fullWidth()',
    '[class.w-full]': 'fullWidth()',
  },
  templateUrl: './tao-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaoButtonComponent {
  /**
   * Button text.
   */
  readonly label = input('Action');

  /**
   * Material icon name.
   *
   * Examples:
   * edit, save, add, delete, check
   */
  readonly icon = input('');

  /**
   * Button appearance.
   */
  readonly appearance = input<TaoButtonAppearance>('filled');

  /**
   * Button color.
   */
  readonly color = input<TaoButtonColor>('basic');

  /**
   * Whether the button is disabled.
   */
  readonly disabled = input(false);

  /**
   * Whether the button is showing a loading state.
   */
  readonly loading = input(false);

  /**
   * Native button type.
   */
  readonly type = input<TaoButtonType>('button');

  /**
   * Button size.
   */
  readonly size = input<TaoButtonSize>('medium');

  /**
   * Whether the button takes the full available width.
   */
  readonly fullWidth = input(false);

  /**
   * Tooltip shown on hover.
   */
  readonly tooltip = input('');

  readonly buttonClasses = computed(() => {
    const appearance = this.appearance();
    const sizeClasses =
      appearance === 'icon'
        ? BUTTON_ICON_SIZE_CLASSES[this.size()]
        : BUTTON_SIZE_CLASSES[this.size()];

    return [
      'tao-button',
      `tao-button--${appearance}`,
      `tao-button--${this.size()}`,
      `tao-button--${this.color()}`,
      '!box-border !items-center !justify-center !gap-2 !m-0 !min-w-0 !font-sans !font-semibold !leading-none !whitespace-nowrap !transition-[color,background-color,border-color,box-shadow,filter,transform] !duration-150 !ease-out focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-tao-primary disabled:!cursor-not-allowed disabled:!opacity-50',
      sizeClasses,
      BUTTON_VARIANT_CLASSES[appearance][this.color()],
      this.fullWidth() && appearance !== 'icon' ? 'tao-button--full-width !w-full' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  /**
   * Computed disabled state.
   */
  readonly isDisabled = () => this.disabled() || this.loading();

  /**
   * Whether the button should display an icon.
   */
  readonly hasIcon = () => !!this.icon() && !this.loading();
}
