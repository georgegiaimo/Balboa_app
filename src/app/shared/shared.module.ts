import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidemenuComponent } from './sidemenu/sidemenu.component';
import { SimpleEditorComponent } from './simple-editor/simple-editor.component';
import { UserHistoricalChartComponent } from './user-historical-chart/user-historical-chart.component';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { AccountChangesChartComponent } from './account-changes-chart/account-changes-chart.component';


@NgModule({
  declarations: [
    SidemenuComponent, 
    SimpleEditorComponent,
    UserHistoricalChartComponent,
    AccountChangesChartComponent
  ],
  imports: [
    CommonModule,
    BaseChartDirective
  ],
  exports: [
    SidemenuComponent, 
    SimpleEditorComponent,
    UserHistoricalChartComponent,
    AccountChangesChartComponent
  ],
  providers: [
    provideCharts(withDefaultRegisterables())
  ]
})
export class SharedModule { }
