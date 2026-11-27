import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductionAdminDashboardComponent } from './production-admin-dashboard.component';

describe('ProductionAdminDashboardComponent', () => {
  let component: ProductionAdminDashboardComponent;
  let fixture: ComponentFixture<ProductionAdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductionAdminDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductionAdminDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
