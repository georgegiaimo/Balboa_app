import { Component, Input, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData, ChartOptions, ChartType } from 'chart.js';

@Component({
  selector: 'app-user-historical-chart',
  standalone: false,
  templateUrl: './user-historical-chart.component.html',
  styleUrl: './user-historical-chart.component.css'
})
export class UserHistoricalChartComponent implements OnInit {

  @Input() data!:any[];
  @Input() production_only!:boolean;

  public barChartType: 'bar' = 'bar';

  
   public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      { 
        data: [], 
        label: 'Active Users',
        backgroundColor: '#3b82f6', // Tailwind blue-500
        hoverBackgroundColor: '#2563eb' 
      },
      { 
        data: [],  
        label: 'Productions',
        backgroundColor: '#94a3b8', // Tailwind slate-400
        hoverBackgroundColor: '#64748b'
      }
    ]
  };

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true }
    },
    plugins: {
      legend: { display: true, position: 'top' }
    }
  };
  
 /*
 public barChartData: ChartData<'bar'> = {
  labels: [],
  datasets: [
    {
      data: [],
      label: 'Active Users',
      yAxisID: 'y',
      backgroundColor: '#3b82f6',
      hoverBackgroundColor: '#2563eb'
    },
    {
      data: [],
      label: 'Productions',
      yAxisID: 'y1',
      backgroundColor: '#94a3b8',
      hoverBackgroundColor: '#64748b'
    }
  ]
};

public barChartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      grid: { display: false }
    },
    y: {
      type: 'linear',
      position: 'left',
      beginAtZero: true,
      title: {
        display: true,
        text: 'Active Users'
      },
      ticks: {
        color: '#3b82f6',
        precision: 0
      }
    },
    y1: {
      type: 'linear',
      position: 'right',
      beginAtZero: true,
      title: {
        display: true,
        text: 'Productions'
      },
      ticks: {
        color: '#64748b',
        precision: 0
      },
      grid: {
        drawOnChartArea: false
      }
    }
  },
  plugins: {
    legend: {
      display: true,
      position: 'top'
    }
  }
};
*/

  ngOnInit(): void {

    if (this.production_only){
      this.barChartData.datasets = [this.barChartData.datasets[0]];
    }

    //console.log('historical_data', this.data);

    this.barChartData.labels = this.data.map((x:any) => { return x.date; });
    this.barChartData.datasets[0].data = this.data.map((x:any) => { return x.users; });
    if (!this.production_only){
      this.barChartData.datasets[1].data = this.data.map((x:any) => { return x.productions; });
    }
  }
}
