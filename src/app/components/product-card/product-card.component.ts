import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Product } from '../../models';
import { ButtonComponent } from '../ui/button/button.component';
import { BadgeComponent } from '../ui/badge/badge.component';
import { RatingComponent } from '../ui/rating/rating.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule,RouterLink, MatIconModule, ButtonComponent, BadgeComponent, RatingComponent],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() add = new EventEmitter<Product>();

  get productRating(): number {
    // replace with product.rating when backend supports it
    return 4 + (Number(this.product.price) % 10) / 10;
  }

  get productReviews(): number {
    return 20 + (Number(this.product.price) % 30);
  }
}
