import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl =
    'https://node-product-api-8r9t.onrender.com/api/products';

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  createProduct(body: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, body);
  }

  updateProduct(id: string, body: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, body);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  bulkCreate(list: Partial<Product>[]): Observable<Product[]> {
    return this.http.post<Product[]>(`${this.baseUrl}/bulk`, list);
  }
}
