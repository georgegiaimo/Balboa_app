import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { map, Observable, of, startWith } from 'rxjs';
import { ApisService } from '../../services/apis.service';
import { GoogleService } from '../../services/google.service';

@Component({
  selector: 'app-edit-identity-client-extended-data',
  standalone:false,
  templateUrl: './edit-identity-client-extended-data.component.html',
  styleUrl: './edit-identity-client-extended-data.component.css'
})
export class EditIdentityClientExtendedDataComponent implements OnInit {

  userForm: FormGroup;
  user_id!:number;
  
  // Example data for autocomplete
  productions!:any[];
  filteredProductions$: Observable<any[]> = of([]);
  showAutocomplete = false;

  show_user_added_succesfully:boolean = false;
  show_user_added_error:boolean = false;

  show_changes_saved_succesfully:boolean = false;
  show_changes_saved_error:boolean = false;
  show_saving_changes:boolean = false;

  managers = ['unassigned', 'Sofia Bejerano', 'Jennalyn Dimalanta', 'Jeremiah Lucas', 'Joey Lampa'];
  user:any;
  extended_data:any;

  constructor(
    public apisService: ApisService,
    public googleService: GoogleService,
    private fb: FormBuilder,
    private router:Router,
    private route:ActivatedRoute) {

    this.userForm = this.fb.group({
      manager: ['unassigned', Validators.required],
      ticket_number: [''],
      has_microsoft_office: [false],
      has_adobe: [false],
      has_zoom_pro: [false],
      has_slack: [false],
      has_docusign: [false],
      has_airtable: [false],
      adobe_charge_number: [''],
      airtable_charge_number: [''],
      notes: ['']
    });

    this.route.params.subscribe( params => {
      this.user_id = params['user_id']; 
    });
  }

  ngOnInit() {
    
    this.loadUser();
    this.loadUserExtendedData();

  }

  loadUser(){
    this.apisService.GetUserDetails(this.user_id).subscribe((response:any) => {
      this.user = response.data.user;
    })
  }

  loadUserExtendedData(){
    this.apisService.GetUserExtendedData(this.user_id).subscribe((response:any) => {
      this.extended_data = response.data;
      
      
      if (this.extended_data) {

        this.userForm.patchValue({
          manager: this.extended_data.manager,
          ticket_number: this.extended_data.ticket_number,
          has_microsoft_office: this.extended_data.has_microsoft_office,
          has_adobe: this.extended_data.has_adobe,
          has_zoom_pro: this.extended_data.has_zoom_pro,
          has_slack: this.extended_data.has_slack,
          has_docusign: this.extended_data.has_docusign,
          has_airtable: this.extended_data.has_airtable,
          adobe_charge_number: this.extended_data.adobe_charge_number,
          airtable_charge_number: this.extended_data.airtable_charge_number,
          notes: this.extended_data.notes,
        });

      }
      else {
        this.extended_data = {};
      }

    })
  }

  onSubmit() {
    if (this.userForm.valid) {
      

      this.show_saving_changes = true;
      
      var object = {
          extended_data_id: this.extended_data?.extended_data_id ? this.extended_data.extended_data_id:null,
          manager: this.userForm.value.manager,
          user_id: this.user.user_id,
          has_microsoft_office: this.userForm.value.has_microsoft_office,
          has_adobe: this.userForm.value.has_adobe,
          has_zoom_pro: this.userForm.value.has_zoom_pro,
          has_slack: this.userForm.value.has_slack,
          has_docusign: this.userForm.value.has_docusign,
          has_airtable: this.userForm.value.has_airtable,
          adobe_charge_number: this.userForm.value.adobe_charge_number,
          airtable_charge_number: this.userForm.value.airtable_charge_number,
          notes: this.userForm.value.notes,
          ticket_number: this.userForm.value.ticket_number
        }


      if (this.extended_data.extended_data_id){
        
       this.apisService.UpdateUserExtendedData(object).subscribe(() => {
         this.show_saving_changes = false;
         this.router.navigate(['u/user-details/' + this.user.user_id]);
       });
       
      }
      else {
        
        this.apisService.AddUserExtendedData(object).subscribe(() => {
           this.show_saving_changes = false;
           this.router.navigate(['u/user-details/' + this.user.user_id]);
        });
      }

      
      
    } else {
      this.userForm.markAllAsTouched();
    }
  }

  gotoUserDetails(){
    if (this.user_id > 0) this.router.navigate(['u/user-details/' + this.user.user_id]);
    else this.router.navigate(['u/users']);
  }

  gotoUsers(){
    this.router.navigate(['u/users']);
  }

}
