import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditIdentityClientExtendedDataComponent } from './edit-identity-client-extended-data.component';

describe('EditIdentityClientExtendedDataComponent', () => {
  let component: EditIdentityClientExtendedDataComponent;
  let fixture: ComponentFixture<EditIdentityClientExtendedDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditIdentityClientExtendedDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditIdentityClientExtendedDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
