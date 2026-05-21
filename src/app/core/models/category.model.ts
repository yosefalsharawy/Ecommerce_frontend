export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface ICategoriesRes {
  message: string;
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
  data: ICategory[];
}

export interface ICategoryRes {
  message: string;
  data: ICategory;
}
