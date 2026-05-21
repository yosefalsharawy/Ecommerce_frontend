import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReportService } from '../../core/services/report-service';
import { StatCard, IReportData } from '../../core/models/report.model';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports implements OnInit {
  reportData!: IReportData;
  statCards!: StatCard[];
  isLoading = true;
  errorMsg = '';

  private colors = [
    'bg-gradient-blue',
    'bg-gradient-green',
    'bg-gradient-purple',
    'bg-gradient-orange',
  ];
  private icons = ['ti-chart-bar', 'ti-currency-dollar', 'ti-shopping-cart', 'ti-box'];

  constructor(private reportService: ReportService) {}

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(startDate?: string, endDate?: string) {
    this.isLoading = true;
    this.errorMsg = '';
    this.reportService.getSalesReport(startDate, endDate).subscribe({
      next: (res) => {
        this.reportData = res.data;
        this.generateStatCards();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching report', err);
        this.errorMsg =
          'Failed to load report data. Please check if the backend report controller is running.';
        this.isLoading = false;
      },
    });
  }

  private generateStatCards() {
    this.statCards = [];
    if (
      !this.reportData ||
      !this.reportData.overallStats ||
      this.reportData.overallStats.length === 0
    )
      return;

    const stats = this.reportData.overallStats[0];

    if (stats.totalRevenue !== undefined) {
      this.statCards.push({
        label: 'Total Revenue',
        value: stats.totalRevenue,
        icon: 'ti-currency-dollar',
        colorClass: 'bg-gradient-blue',
      });
    }

    if (stats.totalOrders !== undefined) {
      this.statCards.push({
        label: 'Total Orders',
        value: stats.totalOrders,
        icon: 'ti-shopping-cart',
        colorClass: 'bg-gradient-green',
      });
    }

    if (stats.totalItemsSold !== undefined) {
      this.statCards.push({
        label: 'Total Items Sold',
        value: stats.totalItemsSold,
        icon: 'ti-box',
        colorClass: 'bg-gradient-purple',
      });
    }
  }
}
