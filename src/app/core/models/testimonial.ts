export interface ITestimonial {
  _id: string;
  user: {
    _id: string;
    name: string;
  };
  comment: string;
  stars: number;
  status: 'pending' | 'approved' | 'refused';
  createdAt: string;
}

export interface ITestimonialRes {
  message: string;
  data: ITestimonial[];
}

