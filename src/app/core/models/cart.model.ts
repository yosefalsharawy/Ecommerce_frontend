import { IProduct } from './product.model';

export interface ICartItem {
  product: IProduct;
  quantity: number;
  price: number;
  isPriceChanged: boolean;
}

export interface ICart {
  _id: string;
  user: string;
  items: ICartItem[];
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface ICartRes {
  message: string;
  data: ICart;
}
