import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Product } from '../../models';
import { ProductCardComponent } from '../product-card/product-card.component';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [NgFor, NgIf, ProductCardComponent],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent {
  @Input() products: Product[] | null = [];
  @Output() addToCart = new EventEmitter<Product>();
}
