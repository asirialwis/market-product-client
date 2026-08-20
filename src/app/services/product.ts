import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateProduct, Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private apiurl = 'http://localhost:5158/api/products';
  
  getProducts():Observable<Product[]>{
    return this.http.get<Product[]>(this.apiurl);
  }

  getProductById(id:number):Observable<Product>{
    return this.http.get<Product>(`${this.apiurl}/${id}`);
  }

  createProduct(dto:CreateProduct):Observable<Product>{
    return this.http.post<Product>(this.apiurl,dto);
  }
  updateProduct(dto:CreateProduct ,id:number):Observable<void>{
    return this.http.put<void>(`${this.apiurl}/${id}`,dto);
  }

  deleteProduct(id:number):Observable<void>{
    return this.http.delete<void>(`${this.apiurl}/${id}`);
  }
}
