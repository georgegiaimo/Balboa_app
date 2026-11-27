import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExecutiveAdminDashboardComponent } from './executive-admin-dashboard.component';

describe('ExecutiveAdminDashboardComponent', () => {
  let component: ExecutiveAdminDashboardComponent;
  let fixture: ComponentFixture<ExecutiveAdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExecutiveAdminDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExecutiveAdminDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
