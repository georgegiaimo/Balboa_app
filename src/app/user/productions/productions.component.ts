import { Component, OnInit } from '@angular/core';
import { ApisService } from '../../services/apis.service';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { LogsService } from '../../services/logs.service';
import { NavigationService } from '../../services/navigation.service';

@Component({
  selector: 'app-productions',
  standalone: false,
  templateUrl: './productions.component.html',
  styleUrl: './productions.component.css'
})
export class ProductionsComponent implements OnInit {

  productions!:any[];
  productions_o!:any[];

  search_query:string = '';
  selected_status:string = 'All';

  sort_name_order:string = 'asc';
  sort_users_order:string = 'asc';
  sort_status_order:string = 'asc';
  sort_start_date_order:string = 'asc';

  get_user_subscription!:Subscription;
  user:any;

  number_active_productions!:number;
  number_writers_room_productions!:number;
  number_post_production_productions!:number;
  number_completed_productions!:number;
  number_all_productions!:number;

  selected_filter:string = 'active';
  page_memory:any;
  

  constructor(
    private router: Router,
    public apisService: ApisService,
    public authService: AuthService,
    public logsService: LogsService,
    public navigationService: NavigationService
  ){}



  ngOnInit(): void {
    

    this.get_user_subscription = this.authService.currentUserSubject.subscribe((currentUser) => {
      if (currentUser) {
        this.user = currentUser;
        this.loadData();

        this.logsService.WriteToLogs({
          admin_id: this.user.admin_id,
          action: '/productions',
          timestamp: Date.now()
        }).subscribe();

      }
      //this.loadHours();
      else this.router.navigate(['/login']);
    });

    this.page_memory = this.navigationService.getPageMemory(this.router.url);

  }

  ngOnDestroy(): void {
    if(this.get_user_subscription) this.get_user_subscription.unsubscribe();
  }

  loadData(){
    this.apisService.GetProductions().subscribe((data:any) => {
      
      //filter removed productions
      this.productions = data.data.filter((x:any) => { return x.status ? (x.status.toLowerCase() != 'removed'):true});

      //filter removed productions
      

      console.log('this.productions', this.productions);
      
      this.productions.forEach((x:any) => {
        if (!x.status) x.status = 'unknown';
      });

      this.productions_o = JSON.parse(JSON.stringify(this.productions));

      this.number_active_productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'active' }).length;
      this.number_writers_room_productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'writers room' }).length;
      this.number_post_production_productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'post production' }).length;
      this.number_completed_productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'completed' }).length;
      this.number_all_productions = this.productions.length;


      if (this.page_memory){
        this.search_query = this.page_memory.search;
        if(this.page_memory.filter) this.selected_filter = this.page_memory.filter;
        this.onSearch();
      }
      else {
        this.onSearch();
      }

      if (this.page_memory){
        this.search_query = this.page_memory.search;
        this.selected_filter = this.page_memory.filter;
        this.onSearch();
      }

    })
  }

  onSearch(){
    //search by name or email
    if (this.search_query && this.search_query.length > 0){
      this.productions = this.productions_o.filter((x:any) => {
        return (x.name.toLowerCase().indexOf(this.search_query.toLowerCase()) > -1);
      });
      this.applyStatusFilter();
    }
    else {
      this.productions = this.productions_o;
      this.applyStatusFilter();
    }

    console.log('productions', this.productions);
  }

  applyStatusFilter(){
    if (this.selected_filter == 'active') this.productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'active'});
    else if (this.selected_filter == 'writers-room') this.productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'writers room'});
    else if (this.selected_filter == 'post-production') this.productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'post production'});
    else if (this.selected_filter == 'completed') this.productions = this.productions.filter((x:any) => { return x.status.toLowerCase() == 'completed'});
  }

  onFilter(){

  }

  clearSearch(){

    this.search_query = '';
    this.productions = this.productions_o;
    this.applyStatusFilter();

  }

  gotoProductionDetails(item:any){
    this.navigationService.savePage( this.router.url, this.search_query, 'u/production-details/' + item.production_id, this.selected_filter);
    this.router.navigate(['u/production-details/' + item.production_id]);
  }

  gotoEditProduction(production_id:number){
    this.router.navigate(['u/edit-production/' + production_id]);
  }

  getStatusClass(status: string): string {
    switch (status ? status.toLowerCase():'') {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'writers room':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'post production':
        return 'bg-gray-600 text-white border-gray-600';
      case 'unknown':
        return 'bg-grey-100 text-grey-800 border-grey-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  sort(field:string){
    if (field == 'name'){
      if (this.sort_name_order == 'asc') this.productions = this.productions.sort((a:any, b:any) => { return a.name.localeCompare(b.name) });
      else this.productions = this.productions.sort((a:any, b:any) => { return b.name.localeCompare(a.name) });

      this.sort_name_order = this.sort_name_order == 'asc' ? 'desc':'asc';
    }
    else if(field == 'users'){
      if (this.sort_users_order == 'asc') this.productions = this.productions.sort((a:any, b:any) => { return a.active_users - b.active_users });
      else this.productions = this.productions.sort((a:any, b:any) => { return b.active_users - a.active_users });

      this.sort_users_order = this.sort_users_order == 'asc' ? 'desc':'asc';
    }
    else if(field == 'status'){
      if (this.sort_status_order == 'asc') this.productions = this.productions.sort((a:any, b:any) => { return a.status.localeCompare(b.status) });
      else this.productions = this.productions.sort((a:any, b:any) => { return b.status.localeCompare(a.status) });

      this.sort_status_order = this.sort_status_order == 'asc' ? 'desc':'asc';
    }
    else if(field == 'start_date'){
      if (this.sort_start_date_order == 'asc') this.productions = this.productions.sort((a:any, b:any) => { return a.start_date_timestamp - b.start_date_timestamp });
      else this.productions = this.productions.sort((a:any, b:any) => { return b.start_date_timestamp - a.start_date_timestamp });

      this.sort_start_date_order = this.sort_start_date_order == 'asc' ? 'desc':'asc';
    }
  }

}
