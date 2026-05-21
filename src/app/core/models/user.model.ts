export interface IAddress {
  label: 'home' | 'work' | 'other';
  addressText: string;
  isDefault: boolean;
}

export interface IUser {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  gender: 'male' | 'female';
  role: 'user' | 'admin';
  isActive: boolean;
  address: IAddress[];
  createdAt: string;
  updatedAt: string;
}

export interface IUsersRes {
  message: string;
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
  data: IUser[];
}

export interface IUserRes {
  message: string;
  data: IUser;
}
