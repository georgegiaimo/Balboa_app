import { Component } from '@angular/core';
import { ApisService } from '../../services/apis.service';
import { Router } from '@angular/router';
import { NavigationService } from '../../services/navigation.service';

@Component({
  selector: 'app-coordinators',
  standalone: false,
  templateUrl: './coordinators.component.html',
  styleUrl: './coordinators.component.css'
})
export class CoordinatorsComponent {
  
  coordinators!:any[];
  coordinators_o!:any[];

  search_query!:string;

  sort_name_order:string = 'asc';
  sort_production_order:string = 'asc';

  selected_filter:string = 'active';

  number_active_users!:number;
  number_all_users!:number;

  page_memory:any;

  constructor(
    public apisService:ApisService,
    public navigationService: NavigationService,
    private router:Router
  ){}

  ngOnInit(): void {
     this.page_memory = this.navigationService.getPageMemory(this.router.url);
    this.loadCoordinators();
  }

  loadCoordinators(){
    this.apisService.GetCoordinators().subscribe((response:any) => {
      this.coordinators = response.data;

      this.coordinators.forEach((x:any) => {
        if (!x.production) x.production = '';
      })

      this.coordinators_o = JSON.parse(JSON.stringify(this.coordinators));
      //console.log('coordinators', this.coordinators);

      this.number_active_users = this.coordinators.filter((x:any) => { return x.status == 'active'}).length;
      this.number_all_users = this.coordinators.length;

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

  gotoCoordinatorDetails(coordinator_id:any){
    this.router.navigate(['a/coordinator-details/'+ coordinator_id]);
  }

  gotoEditCoordinator(coordinator_id:any){
    this.router.navigate(['a/edit-coordinator/'+ coordinator_id]);
  }

  getStatusClass(status: string): string {
    switch (status ? status.toLowerCase():'') {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'guest':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  getIsExecClass(is_executive: number): string {
    if (is_executive) return 'bg-green-100 text-green-800 border-green-200';
    else return 'bg-gray-100 text-gray-800 border-gray-200';
  }

  onSearch(){
    if (this.search_query && this.search_query.length > 0){
      this.coordinators = this.coordinators_o.filter((x:any) => { return (x.first_name + ' ' + x.last_name).toLowerCase().indexOf(this.search_query) > -1});
      this.applyStatusFilter();
    }
    else {
      this.coordinators = this.coordinators_o;
      this.applyStatusFilter();
    }
  }

  applyStatusFilter(){
    console.log('23432');
    if (this.selected_filter == 'active') this.coordinators = this.coordinators.filter((x:any) => { return x.status == 'active'});
    else if (this.selected_filter == 'all') this.coordinators = this.coordinators;
  }

  clearSearch(){
    this.search_query = '';
    this.coordinators = this.coordinators_o;
  }

  sort(field:string){
    if (field == 'name'){
      if (this.sort_name_order == 'asc') this.coordinators = this.coordinators.sort((a:any, b:any) => { return a.first_name.localeCompare(b.first_name) });
      else this.coordinators = this.coordinators.sort((a:any, b:any) => { return b.first_name.localeCompare(a.first_name) });

      this.sort_name_order = this.sort_name_order == 'asc' ? 'desc':'asc';
    }
    else if(field == 'production'){
      if (this.sort_production_order == 'asc') this.coordinators = this.coordinators.sort((a:any, b:any) => { return a.production.localeCompare(b.production) });
      else this.coordinators = this.coordinators.sort((a:any, b:any) => { return b.production.localeCompare(a.production) });

      this.sort_production_order = this.sort_production_order == 'asc' ? 'desc':'asc';
    }
  }

  gotoProduction(item:any){
    console.log('item', item);
    if (!item.assignment) return;
    this.navigationService.savePage( this.router.url, this.search_query, '/u/production-details/'+ item.assignment.production_id, undefined);
    this.router.navigate(['u/production-details/'+ item.assignment.production_id]);
  }

}
