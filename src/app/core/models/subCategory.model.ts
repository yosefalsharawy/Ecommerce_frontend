export interface ISubCategory {
  _id: string;
  name: string;
  slug: string;
  categoryId: string;
  category?: string | { _id: string; name: string; slug: string };
  isActive: boolean;
  isDeleted: boolean;
}

export interface ISubCategoriesRes {
  message: string;
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
  data: ISubCategory[];
}

export interface ISubCategoryRes {
  message: string;
  data: ISubCategory;
}
