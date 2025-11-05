// services/stripe-service.ts
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface PaymentSessionResponse {
  url: string;
}

@Injectable({ providedIn: 'root' })
export class StripeService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7219/api/Payments/create-session'; // Ensure HTTPS port matches your backend

  /**
   * Creates a Stripe Checkout session and returns the hosted payment page URL.
   * @param amount Amount in paise (e.g. ₹100 = 10000)
   * @param currency Currency code (default: 'inr')
   */
  createCheckoutSession(amount: number, currency: string = 'inr'): Observable<PaymentSessionResponse> {
    return this.http.post<PaymentSessionResponse>(this.apiUrl, { amount, currency }).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred.';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error Code: ${error.status}\nMessage: ${error.error?.error || error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => errorMessage); // Return an observable with the error message
  }

  /**
   * Redirects the user to the Stripe-hosted payment page.
   * @param amount Amount in paise
   */
  async redirectToCheckout(amount: number) {
    try {
      const response = await this.createCheckoutSession(amount).toPromise();
      if (response && response.url) {
        window.location.href = response.url; // Redirect to Stripe's page
      } else {
        console.error('Error: Stripe Checkout URL not received in response.');
        // Optionally, update UI to show error
        throw new Error('Stripe Checkout URL not received.');
      }
    } catch (error) {
      console.error('Stripe redirect failed:', error);
      // Optionally, update UI to show error
      throw error; // Re-throw to be caught by the calling component
    }
  }
}