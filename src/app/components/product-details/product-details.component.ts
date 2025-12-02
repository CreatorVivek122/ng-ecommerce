import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf, NgFor, CommonModule } from '@angular/common';
import { EcommerceStoreService } from '../../store/ecommerce.store';
import { LoaderComponent } from '../ui/loader/loader.component';
import { ErrorStateComponent } from '../ui/error-state/error-state.component';
import { ButtonComponent } from '../ui/button/button.component';
import { BadgeComponent } from '../ui/badge/badge.component';
import { RatingComponent } from '../ui/rating/rating.component';
import { ProductListComponent } from '../product-list/product-list.component';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [
    NgIf,
    
    RouterLink,
    LoaderComponent,
    ErrorStateComponent,
    ButtonComponent,
    BadgeComponent,
    RatingComponent,
    ProductListComponent,
    CommonModule
  ],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(EcommerceStoreService);

  product = this.store.selectedProduct;
  loading = this.store.loading;
  error = this.store.error;
  products = this.store.products;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.store.loadSingleProduct(id);
    }
    if (!this.products().length) {
      this.store.loadProducts();
    }
  }

  reload = () => {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.store.loadSingleProduct(id);
    }
  };

  recommended = () => {
    const p = this.product();
    if (!p) return [];
    return this.products()
      .filter((x) => x._id !== p._id && x.category === p.category)
      .slice(0, 4);
  };

  addToCart(item: any) {
    this.store.addToCart(item);
  }
}
