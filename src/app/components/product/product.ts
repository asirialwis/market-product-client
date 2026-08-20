import { Component, inject, OnInit, signal } from '@angular/core';
import { ProductService } from '../../services/product';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class ProductComponent implements OnInit {
  private productService = inject(ProductService);
  private fb = inject(FormBuilder);

  // Signals for state
  protected products = signal<Product[]>([]);
  protected errorMessage = signal<string>('');
  protected successMessage = signal<string>('');
  protected editingproductId = signal<number | null>(null);
  protected isModalOpen = signal<boolean>(false);

  protected productForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.loadProducts();
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  private loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => this.products.set(data),
      error: (err) => this.handleError('Failed to load products', err)
    });
  }

  protected openAddModal(): void {
    this.editingproductId.set(null);
    this.productForm.reset({ name: '', price: 0, stock: 0 });
    this.isModalOpen.set(true);
  }

  protected onEdit(product: Product): void {
    this.editingproductId.set(product.id);
    this.productForm.patchValue({
      name: product.name,
      price: product.price,
      stock: product.stock
    });
    this.isModalOpen.set(true);
  }

  protected closeModal(): void {
    this.isModalOpen.set(false);
    this.editingproductId.set(null);
    this.productForm.reset({ name: '', price: 0, stock: 0 });
  }

  protected onSubmit(): void {
    if (this.productForm.invalid) return;

    const productData = this.productForm.value;
    const currentId = this.editingproductId();

    if (currentId !== null) {
      this.productService.updateProduct(productData,currentId).subscribe({
        next: () => {
          this.successMessage.set('Product updated successfully');
          this.closeModal();
          this.loadProducts();
        },
        error: (err) => this.handleError('Failed to update product', err)
      });
    } else {
      this.productService.createProduct(productData).subscribe({
        next: () => {
          this.successMessage.set('Product added successfully');
          this.closeModal();
          this.loadProducts();
        },
        error: (err) => this.handleError('Failed to add product', err)
      });
    }
  }

  protected onDelete(id: number): void {
    if (!confirm('Are you sure you want to delete this product?')) return;

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.successMessage.set('Product deleted successfully');
        this.loadProducts();
      },
      error: (err) => this.handleError('Failed to delete product', err)
    });
  }

  private handleError(fallbackMsg: string, err: any): void {
    this.errorMessage.set(err.error?.message || fallbackMsg);
    this.successMessage.set('');
  }
}