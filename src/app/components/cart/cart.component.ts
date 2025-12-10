import { Component, computed, inject } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EcommerceStoreService } from '../../store/ecommerce.store';
import { ButtonComponent } from '../ui/button/button.component';
import { MatIcon } from "@angular/material/icon";

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ButtonComponent, MatIcon],
  templateUrl: './cart.component.html',
})
export class CartComponent {
  private store = inject(EcommerceStoreService);

  cart = this.store.cart;

  itemCount = computed(() =>
    this.cart().reduce((sum, item) => sum + item.quantity, 0)
  );

  subtotal = computed(() =>
    this.cart().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
  );

  tax = computed(() => Math.round(this.subtotal() * 0.05));
  total = computed(() => this.subtotal() + this.tax());

  changeQty(id: string, qty: number) {
    this.store.updateQuantity(id, qty);
  }

  remove(id: string) {
    this.store.removeFromCart(id);
  }

  clear() {
    this.store.clearCart();
  }

  checkout() {
    alert('Checkout flow not implemented yet.');
  }
}
