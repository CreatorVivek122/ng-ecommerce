import { NgFor } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-rating',
  standalone: true,
  imports :[NgFor],
  templateUrl: './rating.component.html',
})
export class RatingComponent {
  @Input({ required: true }) value = 4;
  stars = Array.from({ length: 5 });
}
