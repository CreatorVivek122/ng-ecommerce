import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const BASE_URL = 'https://node-product-api-8r9t.onrender.com/api/coupons';

export interface Coupon {
  _id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  status: 'active' | 'inactive' | 'expired';
}

export interface ApplyCouponRequest {
  couponCode: string;
  cartTotal: number;
  userId: string;
}

export interface ApplyCouponResponse {
  success: boolean;
  discountAmount: number;
  newTotal: number;
  couponCode: string;
}

export interface ConfirmOrderRequest {
  couponCode: string;
  userId: string;
}

@Injectable({ providedIn: 'root' })
export class CouponService {
  private http = inject(HttpClient);

  private _appliedCoupon = signal<ApplyCouponResponse | null>(null);
  private _cartTotal = signal<number>(0);

  // public read‑only signals for components
  appliedCoupon = computed(() => this._appliedCoupon());
  cartTotal = computed(() => this._cartTotal());

  // derived values
  discountAmount = computed(() => this._appliedCoupon()?.discountAmount ?? 0);

  discountedTotal = computed(() => {
    const base = this._cartTotal();
    const discount = this._appliedCoupon()?.discountAmount ?? 0;
    // fallback: if backend gave newTotal, you could also return that
    return Math.max(base - discount, 0);
  });

  applyCoupon(body: ApplyCouponRequest): Observable<ApplyCouponResponse> {
    // keep latest cart total so computed can derive discountedTotal
    this._cartTotal.set(body.cartTotal);

    const req$ = this.http.post<ApplyCouponResponse>(
      `${BASE_URL}/apply-coupon`,
      body
    );

    // caller subscribes; when it succeeds, update signal state in subscribe
    // example usage in component:
    // this.couponService.applyCoupon(body).subscribe(res => this.couponService.setAppliedCoupon(res));

    return req$;
  }

  // helper to set/reset applied coupon from components after subscribe
  setAppliedCoupon(res: ApplyCouponResponse | null) {
    this._appliedCoupon.set(res);
  }
  

  clearCoupon() {
    this._appliedCoupon.set(null);
  }

  confirmOrder(body: ConfirmOrderRequest): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${BASE_URL}/confirm-order`,
      body
    );
  }


  getCouponByCode(code: string): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(BASE_URL, {
      params: { code },
    });
  }
}
