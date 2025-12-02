import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { EcommerceStoreService } from '../../store/ecommerce.store';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  private store = inject(EcommerceStoreService);

  cartCount = computed(() =>
    this.store.cart().reduce((sum, item) => sum + item.quantity, 0)
  );
}
