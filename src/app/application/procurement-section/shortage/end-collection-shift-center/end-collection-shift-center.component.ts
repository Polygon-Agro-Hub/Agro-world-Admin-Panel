import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { ProcumentsService } from '../../../../services/procuments/procuments.service';


@Component({
  selector: 'app-end-collection-shift-center',
  standalone: true,
  imports: [LoadingSpinnerComponent, CommonModule],
  templateUrl: './end-collection-shift-center.component.html',
  styleUrl: './end-collection-shift-center.component.css'
})
export class EndCollectionShiftCenterComponent implements OnInit {
  isLoading: boolean = false;
  isAllClosed: boolean = false;
  shiftsArr: ICollectionEndShift[] = [];

  constructor(
    private location: Location,
    private procumentSrv: ProcumentsService,

  ) { }

  ngOnInit(): void {
    this.fetchData();
  }

  fetchData() {
    this.procumentSrv.getCollectionEndShift().subscribe(
      (res: any) => {
        if (res && res.length > 0) {
          this.shiftsArr = res;
          this.isAllClosed = this.shiftsArr.every(shift => shift.isEnded === 1);
          console.log('isAllClosed:', this.isAllClosed);
        }
      }
    )
  }

  goBack(): void {
    this.location.back();
  }

  refresh() { }

  endShift() { }
}


interface ICollectionEndShift {
  id: number;
  officerName: string;
  empId: string;
  regCode: string;
  centerName: string;
  isEnded: number;
  reqAt: Date;
}
