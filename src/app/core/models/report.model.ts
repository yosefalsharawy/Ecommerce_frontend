export interface IOverallStats {
  _id: string;
  totalRevenue: number;
  totalItemsSold: number;
  totalOrders: number;
}

export interface ITopProduct {
  _id: string;
  title: string;
  revenue: number;
  quantitySold: number;
}

export interface ITopClient {
  _id: string;
  name: string;
  totalSpent: number;
  totalOrders: number;
}

export interface IMonthlySales {
  _id: { year: number; month: number };
  totalRevenue: number;
  totalItemsSold: number;
}

export interface IReportData {
  overallStats: IOverallStats[];
  topProducts: ITopProduct[];
  topClients: ITopClient[];
  monthlySales: IMonthlySales[];
}

export interface IReportRes {
  message?: string;
  data: IReportData;
}

export interface StatCard {
  label: string;
  value: number;
  icon: string;
  colorClass: string;
}