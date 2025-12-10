import { Component, OnInit, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { EcommerceStoreService } from '../../store/ecommerce.store';
import { ProductListComponent } from '../product-list/product-list.component';
import { LoaderComponent } from '../ui/loader/loader.component';
import { ErrorStateComponent } from '../ui/error-state/error-state.component';
import { ButtonComponent } from '../ui/button/button.component';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NgIf,
    ProductListComponent,
    LoaderComponent,
    RouterLink,
    ErrorStateComponent,
    ButtonComponent
],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private store = inject(EcommerceStoreService);

  products = this.store.products;
  loading = this.store.loading;
  error = this.store.error;

  ngOnInit(): void {
    if (!this.products().length) {
      this.store.loadProducts();
    }
  }

  reload = () => this.store.loadProducts();

  handleAddToCart(product: any) {
    this.store.addToCart(product);
  }
}
