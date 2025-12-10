import { inject, Injectable } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { tapResponse } from '@ngrx/operators';
import { Product, CartItem } from '../models';
import { ProductService } from '../services/product.service';
import { firstValueFrom } from 'rxjs';
import { withStorageSync } from '@angular-architects/ngrx-toolkit';

export interface EcommerceState {
  products: Product[];
  selectedProduct: Product | null;
  cart: CartItem[];
  loading: boolean;
  error: string | null;
}

const initialState: EcommerceState = {
  products: [],
  selectedProduct: null,
  cart: [],
  loading: false,
  error: null,
};

export const EcommerceStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),

  withStorageSync({
    key: 'key',
    select: ({ products, cart, selectedProduct }) => ({
      products,
      cart,
      selectedProduct,
    }),
  }),

  withMethods((store, productService = inject(ProductService)) => ({
    async loadProducts() {
      patchState(store, { loading: true, error: null });
      try {
        const data = await firstValueFrom(productService.getProducts());
        patchState(store, { products: data, loading: false });
      } catch (err: any) {
        patchState(store, {
          loading: false,
          error: 'Failed to load products',
        });
      }
    },

    async loadSingleProduct(id: string) {
      patchState(store, { loading: true, error: null, selectedProduct: null });
      try {
        const product = await firstValueFrom(productService.getProductById(id));
        patchState(store, { selectedProduct: product, loading: false });
      } catch (err: any) {
        patchState(store, {
          loading: false,
          error: 'Failed to load product',
        });
      }
    },

    addToCart(product: Product) {
      const current = store.cart();
      const idx = current.findIndex((c) => c.product._id === product._id);
      let updated: CartItem[];
      if (idx > -1) {
        updated = current.map((c, i) =>
          i === idx ? { ...c, quantity: c.quantity + 1 } : c
        );
      } else {
        updated = [...current, { product, quantity: 1 }];
      }
      patchState(store, { cart: updated });
    },

    removeFromCart(productId: string) {
      const updated = store.cart().filter((c) => c.product._id !== productId);
      patchState(store, { cart: updated });
    },

    clearCart() {
      patchState(store, { cart: [] });
    },

    updateQuantity(productId: string, quantity: number) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
        return;
      }
      const updated = store
        .cart()
        .map((c) => (c.product._id === productId ? { ...c, quantity } : c));
      patchState(store, { cart: updated });
    },
  }))
);

@Injectable({ providedIn: 'root' })
export class EcommerceStoreService extends EcommerceStore {}
