import { Component, OnDestroy, OnInit } from '@angular/core';
import { ReportsService } from '../../services/reports.service';
import { Router } from '@angular/router';
import { CommonService } from '../../services/common.service';
import { GoogleService } from '../../services/google.service';
import { LogsService } from '../../services/logs.service';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-executive-admin-dashboard',
  standalone: false,
  templateUrl: './executive-admin-dashboard2.component.html',
  styleUrl: './executive-admin-dashboard.component.css'
})
export class ExecutiveAdminDashboardComponent implements OnInit, OnDestroy {

  productions!:any;
  active_productions!:any[];
  domains!:any[];
  historical_data!:any[];

  number_active_users!:number;
  number_all_users!:number;
  number_productions!:number;

  last_updated!:string;
  writers_room_productions!:number;
  post_production_productions!:number;

  show_syncing_data:boolean = false;

  get_user_subscription!:Subscription;
  user:any;

  selected_view:string = 'Features';

  chart_data!:any[];
  activity!:any[];
  users!:any[];

  production:any;
  historical_data_current:any;
  chart_data2:any;

  constructor(
    public reportsService: ReportsService,
    public commonService: CommonService,
    public googleService: GoogleService,
    public logsService: LogsService,
    public authService: AuthService,
    private router: Router
  ){}

  ngOnInit(): void {
    

    this.get_user_subscription = this.authService.currentUserSubject.subscribe((currentUser) => {
      if (currentUser) {
        this.user = currentUser;
        this.loadData();

        this.logsService.WriteToLogs({
          admin_id: this.user.admin_id,
          action: '/dashboard',
          timestamp: Date.now()
        }).subscribe();

      }
      //this.loadHours();
      else {
        console.log('@dashboard logout');
        this.router.navigate(['/login']);
      }
    });
  }

  ngOnDestroy(): void {
    if(this.get_user_subscription) this.get_user_subscription.unsubscribe();
  }

  /*
  gotoDomainDetails(item:any){
    this.router.navigate(['u/domain-details/' + item.domain]);
  }
  */

  gotoProduction(item:any){
    this.router.navigate(['e/production-details/' + item.production_id]);
  }

  gotoProductions(){
    this.router.navigate(['e/productions']);
  }

  loadData(){

    //console.log('this.user', this.user);
    this.reportsService.GetDashboardDataExecutive(this.user.admin_id).subscribe((response:any) => {

      //console.log('response', response);
      this.productions = response.data.productions;
      this.historical_data = response.data.historical_data;
      this.users = response.data.users;
      this.activity = response.data.activity;
      this.processActivityData();


      this.number_active_users = response.data.users.filter((x:any) => { return x.assignment_status == 'active'; }).length;
      this.number_all_users = response.data.users.length;

      this.activity.forEach((x:any) => {
        var params = JSON.parse(x.params);
        x.user_name = params[0].text.split('(')[0];
      })

      this.historical_data_current = this.historical_data.find((x:any) => { return x.is_current_month;});
      //console.log('this.historical_data_current',this.historical_data_current);

      //console.log('this.historical_data',this.historical_data);

      this.chart_data = this.historical_data.map((x:any) => {
        return {
          date: `${x.month.slice(0,3)} ${x.year}`,
          users: x.count
        }
      });

      this.chart_data2 = this.historical_data.map((x:any) => {
        return {
          date: `${x.month.slice(0,3)} ${x.year}`,
          added: x.number_of_added_users,
          removed: x.number_of_removed_users
        }
      });

      this.last_updated = this.commonService.getWhen(response.data.last_updated_timestamp);

      //console.log('historical data', this.historical_data);

      //calculate number of users
      /*
      var users = 0;
      this.productions.forEach((x:any) => {
        users += x.active_users;
      });

      this.last_updated = this.commonService.getWhen(this.historical_data[this.historical_data.length-1].timestamp);

      this.number_users = users;
      this.number_productions = this.productions.filter((x:any) => { return x.status ? x.status.toLowerCase() == 'active':false; }).length;
      */
    })
  }

  syncNow(){
    this.show_syncing_data = true;

     this.logsService.WriteToLogs({
      admin_id: this.user.admin_id,
      action: 'Performed Data Sync from dashboard',
      timestamp: Date.now()
    }).subscribe();

    this.googleService.SyncData().subscribe((response:any) => {
      this.show_syncing_data = false;
      this.loadData();
    })
  }

  goToTVDashboard(){
    this.router.navigate(['e/dashboard']);
  }

  processActivityData(){

    /*
    this.activity.forEach((x:any) => {
      x.template = x.template.replace(' from {1}','');
      x.template = x.template.replace(' to {1}','');
    });
    */
    this.activity.forEach((x:any) => {
        x.segments = [];
        var params = JSON.parse(x.params);
        var segmentsx = x.template.split(/(\{.\})/g);
        var ctr = 0;
        segmentsx.forEach((n:any) => {
          var segment:any = {}
          segment.is_token = this.isToken(n);
          if (segment.is_token) {
            segment.param = this.getParam(n,params);
            if (segment.param.type == 'user') segment.url = '/e/user-details/' + segment.param.id;
            else if (segment.param.type == 'production') segment.url = '/e/production-details/' + segment.param.id;
          }
          else segment.text = n;
          
          segment.ctr = ctr;
          ctr += 1;
          x.segments.push(segment);
        });
      });

      //console.log('activity', this.activity);
  }

  // Helper to find which param matches the {0} or {1} token
  getParam(token: string, params: any[]) {
    const index = parseInt(token.replace(/[{}]/g, ''), 10);
    return params[index];
  }

  isToken(segment: string): boolean {
    return /^\{.\}$/.test(segment);
  }

  gotoUsers(){
    this.router.navigate(['e/users']);
  }

  gotoActivity(){
    this.router.navigate(['e/activity']);
  }

  getStatusClass(status: string): string {
    switch (status ? status.toLowerCase():'') {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'writers room':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'removed':
       return 'bg-gray-100 text-gray-800 border-gray-100';
      case 'unknown':
        return 'bg-grey-100 text-grey-800 border-grey-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  gotoProductionDetails(item:any){
    this.router.navigate(['e/production-details/' + item.production_id]);
  }

}
