import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass],
  templateUrl: './button.component.html',
})
export class ButtonComponent {
  @Input() variant: 'primary' | 'ghost' | 'outline' | 'black' = 'primary';
  @Input() disabled = false;

  get variantClasses() {
    switch (this.variant) {
      case 'ghost':
        return 'bg-transparent text-slate-900 hover:bg-slate-100 border-transparent shadow-none';
      case 'outline':
        return 'bg-white text-slate-900 hover:bg-slate-100 border-slate-300';
      case 'black' :
        return 'bg-white text-red-900 hover:bg-black border-primary-300';
      default:
        return '';
    }
  }
}
