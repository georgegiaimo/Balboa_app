import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountChangesChartComponent } from './account-changes-chart.component';

describe('AccountChangesChartComponent', () => {
  let component: AccountChangesChartComponent;
  let fixture: ComponentFixture<AccountChangesChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountChangesChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccountChangesChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
