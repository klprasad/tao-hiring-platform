import { Component, input } from '@angular/core';

@Component({
  selector: 'tao-loading-state',
  host: { class: 'block' },
  templateUrl: './tao-loading-state.component.html',
})
export class TaoLoadingStateComponent {
  readonly label = input('Loading');
  readonly loading = input(false);
}
