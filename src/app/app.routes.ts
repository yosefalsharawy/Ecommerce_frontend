import { Routes } from '@angular/router';
import { userGaurdGuard } from './core/guards/user-gaurd-guard';
import { checkSignUpGuard } from './core/guards/check-sign-up-guard';
import { adminGuard } from './core/guards/admin-guard-guard';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then((c) => c.Dashboard),
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'reports', pathMatch: 'full' },
      {
        path: 'reports',
        loadComponent: () => import('./dashboard/reports/reports').then((c) => c.Reports),
      },
      {
        path: 'orders',
        loadComponent: () => import('./dashboard/order/order').then((c) => c.Order),
      },
      {
        path: 'products',
        loadComponent: () => import('./dashboard/product-list/product-list').then((c) => c.ProductList),
      },
      {
        path: 'categories',
        loadComponent: () => import('./dashboard/category-list/category-list').then((c) => c.CategoryList),
      },
      {
        path: 'subcategories',
        loadComponent: () => import('./dashboard/subcategory-list/subcategory-list').then((c) => c.SubCategoryList),
      },
      {
        path: 'users',
        loadComponent: () => import('./dashboard/user-list/user-list').then((c) => c.UserList),
      },
      {
        path: 'settings',
        loadComponent: () => import('./dashboard/settings/settings').then((c) => c.Settings),
      },
      {
        path: 'testimonials',
        loadComponent: () => import('./dashboard/testimonial-list/testimonial-list').then((c) => c.TestimonialList),
      },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./layout/layout').then((c) => c.Layout),
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadComponent: () => import('./layout/home/home').then((c) => c.Home),
      },
      {
        path: 'product',
        loadComponent: () =>
          import('./layout/product-list/product-list').then((c) => c.ProductList),
      },
      {
        path: 'product/:slug',
        loadComponent: () =>
          import('./layout/product-list/product-page/product-page').then((c) => c.ProductPage),
      },
      {
        path: 'account',
        loadComponent: () => import('./layout/account/account').then((c) => c.Account),
        canActivate: [userGaurdGuard],
      },
      {
        path: 'cart',
        loadComponent: () => import('./layout/cart/cart').then((c) => c.Cart),
      },
      {
        path: 'checkout',
        loadComponent: () => import('./layout/checkout/checkout').then((c) => c.Checkout),
        canActivate: [userGaurdGuard],
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((c) => c.Login),
  },
  {
    path: 'signup',
    loadComponent: () => import('./sign-up/sign-up').then((c) => c.SignUp),
    canDeactivate: [checkSignUpGuard],
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((c) => c.NotFound),
  },
];
