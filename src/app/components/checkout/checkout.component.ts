import { Component, inject, Type } from '@angular/core';
import { NgIf, NgFor, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { EcommerceStoreService } from '../../store/ecommerce.store';
import { ButtonComponent } from '../ui/button/button.component';
import { Coupon, CouponService } from '../../services/coupon.service';
import { FormsModule } from '@angular/forms';
import { ReadyToPayChangeResponse } from '@google-pay/button-angular';
import { GooglePayButtonModule } from '@google-pay/button-angular';
import { PaymentSuccessComponent } from '../ui/payment-success/payment-success.component';
import { Router } from '@angular/router';
// import type { GooglePayButton } from '@google-pay/button-angular';
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    NgClass,
    FormsModule,
    RouterLink,
    MatIconModule,
    GooglePayButtonModule,
    PaymentSuccessComponent,
  ],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent {
  private router = inject(Router);

  private store = inject(EcommerceStoreService);
  private couponService = inject(CouponService);
  discountAmountSignal = this.couponService.discountAmount;
  discountedTotalSignal = this.couponService.discountedTotal;

  cart = this.store.cart;

  selectedShipping: 'free' | 'express' = 'free';
  discountCode = '';
  appliedCouponCode: string | null = null;
  discountAmount = 0;
  applying = false;
  applyError: string | null = null;

  // temp; replace with real auth user
  readonly userId = 'vivek';

  couponFromDb: Coupon | null = null;

  constructor(
    // if using inject() you can also do: private couponService = inject(CouponService);
    couponService: CouponService
  ) {}

  loadCouponFromDb(code: string) {
    this.couponService.getCouponByCode(code).subscribe({
      next: (coupons) => {
        // backend returns array; pick first active one
        const c = coupons && coupons.length ? coupons[0] : null;
        this.couponFromDb = c;

        if (c?.code) {
          // put DB code into the variable bound to the input
          this.discountCode = c.code;
        }
      },
      error: (err) => {
        console.error('Failed to load coupon from DB', err);
        this.couponFromDb = null;
      },
    });
  }

  get subtotal(): number {
    return this.cart().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  }

  get shipping(): number {
    return this.selectedShipping === 'free' ? 0 : 90;
  }

  get estimatedTax(): number {
    return Math.round(this.subtotal * 0.05);
  }

  // If you want final bill including shipping/tax and discount:
  get total(): number {
    // discountedTotalSignal already = subtotal - couponDiscount
      return  (this.subtotal + this.shipping + this.estimatedTax) - this.discountAmount;
  }

  applyDiscount() {
    if (!this.discountCode.trim() || !this.cart().length || this.applying)
      return;

    this.applying = true;
    this.applyError = null;

    this.couponService
      .applyCoupon({
        couponCode: this.discountCode.trim(),
        cartTotal: this.subtotal, // MUST be > 0
        userId: this.userId,
      })
      .subscribe({
        next: (res) => {
          console.log('coupon response', res);
          if (res.success) {
            this.couponService.setAppliedCoupon(res); // <-- critical
            this.appliedCouponCode = res.couponCode;
            this.discountAmount = res.discountAmount; // optional local copy
            console.log(this.discountAmount);
            
          } else {
            this.couponService.clearCoupon();
            this.appliedCouponCode = null;
            this.discountAmount = 0;
            this.applyError = 'Coupon is not valid for this order.';
          }
          this.applying = false;
        },
        error: (err) => {
          console.error('apply coupon error', err);
          this.couponService.clearCoupon();
          this.appliedCouponCode = null;
          this.discountAmount = 0;
          this.applyError = 'Failed to apply coupon. Please try again.';
          this.applying = false;
        },
      });
  }

  paymentRequest: google.payments.api.PaymentDataRequest = {
    apiVersion: 2,
    apiVersionMinor: 0,
    allowedPaymentMethods: [
      {
        type: 'CARD',
        parameters: {
          allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
          allowedCardNetworks: ['VISA', 'MASTERCARD', 'AMEX'],
        },
        tokenizationSpecification: {
          type: 'PAYMENT_GATEWAY',
          parameters: {
            gateway: 'example', // demo only
            gatewayMerchantId: 'exampleMerchantId',
          },
        },
      },
    ],
    merchantInfo: {
      merchantId: '12345678901234567890', // demo ID
      merchantName: 'ShopLite Demo Store',
    },
    transactionInfo: {
      totalPriceStatus: 'FINAL',
      totalPriceLabel: 'Total',
      totalPrice: '0.00', // will be updated in getter below
      currencyCode: 'INR',
      countryCode: 'IN',
    },
  };

  // To always send the latest total to Google Pay, expose a getter:
  get gpayPaymentRequest(): google.payments.api.PaymentDataRequest {
    return {
      ...this.paymentRequest,
      transactionInfo: {
        ...this.paymentRequest.transactionInfo,
        totalPrice: this.total.toFixed(2),
      },
    };
  }

  showSuccess = false;

  onLoadPaymentData(event: any) {
    console.log('Google Pay payment data loaded', event.detail || event);

    // 1) show success overlay
    this.showSuccess = true;

    // 2) clear cart + navigate home after a short delay
    setTimeout(() => {
      this.store.clearCart(); // empties global cart
      this.showSuccess = false; // hides success modal if still visible
      this.router.navigate(['/']); // redirect to home
    }, 3000); // 1.5s so user can see the green tick
  }

  onSuccessClose() {
    this.store.clearCart();
    this.showSuccess = false;
    this.router.navigate(['/']);
  }

  onPaymentAuthorized(
    paymentData: google.payments.api.PaymentData
  ): google.payments.api.PaymentAuthorizationResult {
    // Google Pay expects a result; for demo just return success.
    console.log('Payment authorized', paymentData);
    return { transactionState: 'SUCCESS' };
  }

  onError(event: ErrorEvent) {
    console.error('Google Pay error', event.error);
    alert('Google Pay failed, please try again.');
  }

  proceedToPayment() {
    // call confirm-order only if coupon successfully applied
    if (this.appliedCouponCode) {
      this.couponService
        .confirmOrder({
          couponCode: this.appliedCouponCode,
          userId: this.userId,
        })
        .subscribe({
          next: () => {
            alert('Order confirmed with coupon. Redirecting to payment...');
            // TODO: route to payment page / gateway
          },
          error: () => {
            alert(
              'Order confirmation with coupon failed. You can retry or continue without coupon.'
            );
          },
        });
    } else {
      alert('Proceeding to payment (no coupon applied)...');
    }
  }
}
