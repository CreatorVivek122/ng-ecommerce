import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports : [NgClass],
  templateUrl: './badge.component.html',
})
export class BadgeComponent {
  @Input() color: 'default' | 'success' | 'danger' = 'default';

  get colorClasses() {
    switch (this.color) {
      case 'success':
        return 'bg-emerald-100 text-emerald-700';
      case 'danger':
        return 'bg-rose-100 text-rose-700';
      default:
        return '';
    }
  }
}
