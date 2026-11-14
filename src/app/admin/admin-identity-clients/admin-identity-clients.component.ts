import { Component, OnInit } from '@angular/core';
import { ApisService } from '../../services/apis.service';
import { Router } from '@angular/router';
import { DocsService } from '../../services/docs.service';
import { firstValueFrom, Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { LogsService } from '../../services/logs.service';
import { NavigationService } from '../../services/navigation.service';

@Component({
  selector: 'app-admin-identity-clients',
  standalone: false,
  templateUrl: './admin-identity-clients.component.html',
  styleUrl: './admin-identity-clients.component.css'
})
export class AdminIdentityClientsComponent implements OnInit {

  users!:any[];
  users_o!:any[];

  search_query!:string;

  show_file_upload:boolean = false;
  show_bulk_upload_success:boolean = false;
  show_bulk_upload_error:boolean = false;
  show_uploading_users:boolean = false;
  show_upload_type:boolean = false;

  upload_error!:string;

  selected_file!:File;
  run:any;
  runStatusInterval:any;
  selected_type!:string;

  get_user_subscription!:Subscription;
  user:any;

  page_memory:any;
  selected_filter:string = 'active';

  number_active_users!:number;
  number_inactive_users!:number;
  number_all_users!:number;

  sort_name_order:string = 'asc';
  sort_manager_order:string = 'asc';
  sort_assignment_order:string = 'asc';
  
  constructor(
    public apisService:ApisService,
    public docsService:DocsService,
    private router: Router,
    public logsService: LogsService,
    public authService: AuthService,
    public navigationService: NavigationService
  ){}

  ngOnInit(): void {
    

    this.get_user_subscription = this.authService.currentUserSubject.subscribe((currentUser) => {
      if (currentUser) {
        this.user = currentUser;
        this.loadUsers();

        this.logsService.WriteToLogs({
          admin_id: this.user.admin_id,
          action: '/users',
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

  loadUsers(){
    this.apisService.GetIdentityClientsUsers().subscribe((response:any) => {
      this.users = response.data.filter((x:any) => { return x.is_identity_client});

      console.log('this.users', this.users);

      this.users.forEach((x:any) => {

        var user_name = x.first_name + ' ' + x.last_name;
        x.name = user_name;

        var current_assignment = x.productions.find((n:any) => { return n.assignment_status == 'active'});
        if (current_assignment) {
          x.assignment = current_assignment;
          x.status = 'active';
        }

        else {
          x.status = 'inactive';
        }

        if (!x.manager) x.manager = 'unassigned';

      });

      //console.log('this.users', response.data);
      this.users_o = JSON.parse(JSON.stringify(this.users));

      this.number_active_users = this.users.filter((x:any) => { return x.status == 'active' }).length;
      this.number_inactive_users = this.users.filter((x:any) => { return x.status == 'inactive' }).length;
      this.number_all_users = this.users.length;

      if (this.page_memory){
        this.search_query = this.page_memory.search;
        if(this.page_memory.filter) this.selected_filter = this.page_memory.filter;
        this.onSearch();
      }
      else {
        this.onSearch();
      }
    })
  }

  onSearch(){
    //search by name or email
    if (this.search_query && this.search_query.length > 0){
      this.users = this.users_o.filter((x:any) => {
        return (x.name.toLowerCase().indexOf(this.search_query.toLowerCase()) > -1) || (x.personal_email.toLowerCase().indexOf(this.search_query.toLowerCase()) > -1);
      });
      this.applyStatusFilter();
    }
    else {
      this.users = this.users_o;
      this.applyStatusFilter();
    }

    console.log('users', this.users);
  }

  applyStatusFilter(){
    if (this.selected_filter == 'active') this.users = this.users.filter((x:any) => { return x.status == 'active'});
    else if (this.selected_filter == 'inactive') this.users = this.users.filter((x:any) => { return x.status == 'inactive'});
  }

  clearSearch(){
    this.search_query = '';
    this.users = this.users_o;
  }

  gotoUserDetails(user:any){
    this.navigationService.savePage( this.router.url, this.search_query, '/u/user-details/'+ user.user_id, this.selected_filter);
    this.router.navigate(['u/user-details/'+ user.user_id]);
  }

  gotoEditUser(user_id:number){
    this.router.navigate(['u/edit-user/' + user_id]);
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

  getManagerClass(manager: string): string {
   if (manager == 'unassigned') return 'text-center bg-gray-100 text-gray-700 border-gray-200';
   else return 'text-gray-900';
  }

  getIdentityUserClass(is_identity_user: boolean): string {
    if (is_identity_user)    return 'bg-green-100 text-green-800 border-green-200';
    else return 'bg-grey-100 text-grey-800 border-grey-200';
  }

   gotoProduction(item:any){
    if (!item.assignment) return;
    this.navigationService.savePage( this.router.url, this.search_query, '/u/production-details/'+ item.assignment.production_id, undefined);
    this.router.navigate(['u/production-details/'+ item.assignment.production_id]);
  }

  sort(field:string){
    if (field == 'name'){
      if (this.sort_name_order == 'asc') this.users = this.users.sort((a:any, b:any) => { return a.name.localeCompare(b.name) });
      else this.users = this.users.sort((a:any, b:any) => { return b.name.localeCompare(a.name) });

      this.sort_name_order = this.sort_name_order == 'asc' ? 'desc':'asc';
    }
    else if(field == 'manager'){
      if (this.sort_manager_order == 'asc') this.users = this.users.sort((a:any, b:any) => { return a.manager.localeCompare(b.manager) });
      else this.users = this.users.sort((a:any, b:any) => { return b.manager.localeCompare(a.manager) });

      this.sort_manager_order = this.sort_manager_order == 'asc' ? 'desc':'asc';
      console.log('this.sort_manager_order',this.sort_manager_order);
    }
    else if(field == 'assignment'){
      if (this.sort_assignment_order == 'asc') this.users = this.users.sort((a:any, b:any) => { return a.assignment.name.localeCompare(b.assignment.name) });
      else this.users = this.users.sort((a:any, b:any) => { return b.assignment.name.localeCompare(a.assignment.name) });

      this.sort_assignment_order = this.sort_assignment_order == 'asc' ? 'desc':'asc';
    }
  }

}

