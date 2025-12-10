import { Component, Input } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-rating',
  standalone: true,
  imports: [NgFor, NgClass ,NgIf, MatIconModule],
  templateUrl: './rating.component.html',
})
export class RatingComponent {
  @Input() value = 0;            // e.g. 4.3
  @Input() max = 5;              // total stars
  @Input() reviews?: number;     // optional review count
  @Input() size: 'sm' | 'md' = 'md';

  get fullStars(): number {
    return Math.floor(this.value);
  }

  get hasHalfStar(): boolean {
    const decimal = this.value - this.fullStars;
    return decimal >= 0.25 && decimal < 0.75;
  }
  
  get emptyStars(): number {
    const used = this.fullStars + (this.hasHalfStar ? 1 : 0);
    return Math.max(this.max - used, 0);
  }

  get displayValue(): string {
    return this.value.toFixed(1);
  }

  get iconSizeClasses(): string {
    return this.size === 'sm' ? 'text-xs' : 'text-sm';
  }
}
