import { IProduct } from './product.model';

export interface IAddress {
  label: string;
  addressText: string;
}

export interface IRefund {
  status: 'none' | 'pending' | 'approved' | 'refused';
  reason: string;
}

export interface IOrderUser {
  _id: string;
  name: string;
  email: string;
}

export interface IProductItem {
  product: IProduct;
  title: string;
  price: number;
  quantity: number;
}

export interface IOrder {
  _id: string;
  user: string | IOrderUser;
  phone: string;
  address: IAddress;
  status: 'pending' | 'preparing' | 'shipped' | 'received' | 'refused' | 'cancelledByUser' | 'cancelledByAdmin';
  products: IProductItem[];
  totalPrice: number;
  refund?: IRefund;
  createdAt: string;
  updatedAt: string;
}

export interface IOrdersRes {
  message: string;
  data: IOrder[];
}

export interface IOrderRes {
  message: string;
  data: IOrder;
}
