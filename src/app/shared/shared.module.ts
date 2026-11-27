import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidemenuComponent } from './sidemenu/sidemenu.component';
import { SimpleEditorComponent } from './simple-editor/simple-editor.component';
import { UserHistoricalChartComponent } from './user-historical-chart/user-historical-chart.component';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';


@NgModule({
  declarations: [
    SidemenuComponent, 
    SimpleEditorComponent,
    UserHistoricalChartComponent
  ],
  imports: [
    CommonModule,
    BaseChartDirective
  ],
  exports: [
    SidemenuComponent, 
    SimpleEditorComponent,
    UserHistoricalChartComponent
  ],
  providers: [
    provideCharts(withDefaultRegisterables())
  ]
})
export class SharedModule { }
