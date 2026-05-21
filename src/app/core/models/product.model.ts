import { ISubCategory } from './subCategory.model';

export interface IPopulated {
  _id: string;
  name: string;
  slug: string;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  imgURL: string;
  price: number;
  stock: number;
  slug: string;
  category: IPopulated;
  subCategory: ISubCategory;
  isActive: boolean;
  isDeleted: boolean;
  isSeasonal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IProductsRes {
  message: string;
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
  data: IProduct[];
}

export interface IProductRes {
  message: string;
  data: IProduct;
}
