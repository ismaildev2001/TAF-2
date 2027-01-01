import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  thumbnail: string;
  images: string[];
  brand?: string;
}

interface ProductsResponse { products: Product[]; total: number; skip: number; limit: number }

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  getProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>('https://dummyjson.com/products?limit=100');
  }
}
