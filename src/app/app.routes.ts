import { Routes } from '@angular/router';
import { ProductComponent } from './components/product/product';

export const routes: Routes = [
  { path: '', component: ProductComponent },
  { path: '**', redirectTo: '' }
];
