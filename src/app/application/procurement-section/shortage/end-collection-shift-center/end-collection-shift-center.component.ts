import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { ProcumentsService } from '../../../../services/procuments/procuments.service';
import { ShortageTodayComponent } from '../shortage-today/shortage-today.component';
import {
  EndCollectionShiftListComponent,
  ICollectionEndShift,
} from './end-collection-shift-list/end-collection-shift-list.component';

/** NO_SHIFTS: nothing assigned for the date; SHIFT_ENDED: all closed; OPEN: some still open. */
type ShiftStatus = 'NO_SHIFTS' | 'SHIFT_ENDED' | 'OPEN';

@Component({
  selector: 'app-end-collection-shift-center',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSpinnerComponent,
    EndCollectionShiftListComponent,
    ShortageTodayComponent,
  ],
  templateUrl: './end-collection-shift-center.component.html',
  styleUrl: './end-collection-shift-center.component.css',
})
export class EndCollectionShiftCenterComponent implements OnInit {
  isLoading = false;
  hasLoaded = false;
  /** Shifts are always shown for today; refreshed on every fetch so it rolls over past midnight. */
  today: Date = new Date();
  status: ShiftStatus = 'NO_SHIFTS';
  shiftsArr: ICollectionEndShift[] = [];

  constructor(
    private location: Location,
    private procumentSrv: ProcumentsService,
  ) {}

  ngOnInit(): void {
    this.fetchData();
  }

  /** End Shift is allowed only when there are open shifts and every one has requested closure. */
  get canEndShift(): boolean {
    return (
      this.status === 'OPEN' &&
      this.shiftsArr.length > 0 &&
      this.shiftsArr.every((s) => Number(s.isEnded) === 1)
    );
  }

  fetchData(): void {
    this.today = new Date();
    this.isLoading = true;
    this.procumentSrv.getCollectionEndShift(this.toDateString(this.today)).subscribe({
      next: (res: any) => {
        this.status = (res?.status as ShiftStatus) ?? 'NO_SHIFTS';
        this.shiftsArr = Array.isArray(res?.data) ? res.data : [];
        this.isLoading = false;
        this.hasLoaded = true;
      },
      error: (err) => {
        console.error('Error fetching collection shifts:', err);
        this.status = 'NO_SHIFTS';
        this.shiftsArr = [];
        this.isLoading = false;
        this.hasLoaded = true;
      },
    });
  }

  refresh(): void {
    this.fetchData();
  }

  confirmEndShift(): void {
  if (!this.canEndShift) return;

  Swal.fire({
    title: 'Collection Shift Closure Confirmation',
    html: 'Are you sure you want to close the shift?<br>This action will end your current collection shift.',
    showCancelButton: true,
    confirmButtonText: 'Yes, Close',
    cancelButtonText: 'No, Go Back',
    confirmButtonColor: '#3980C0',
    cancelButtonColor: '#74788D',
    reverseButtons: true,
    customClass: {
      popup: 'bg-white dark:bg-tileBlack text-black dark:text-white rounded-2xl pt-2',
      title: 'font-[600] tracking-wide text-lg',
      htmlContainer: 'tracking-wide',
      confirmButton: 'px-10 py-2 rounded-md font-[600] tracking-wide',
      cancelButton: 'px-10 py-2 rounded-md font-[600] tracking-wide',
    },
  }).then((result) => {
    if (result.isConfirmed) {
      this.endShift();
    }
  });
}

  private endShift(): void {
    const ids = this.shiftsArr.map((s) => s.id);
    this.isLoading = true;

    this.procumentSrv.endCollectionShift(this.toDateString(this.today), ids).subscribe({
      next: () => {
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: 'Shift Ended',
          text: 'The collection shift was closed successfully.',
          timer: 2000,
          showConfirmButton: false,
          customClass: { popup: 'bg-white dark:bg-tileBlack text-black dark:text-white' },
        });
        this.fetchData();
      },
      error: (err) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Could not end the shift',
          text: err?.error?.error || 'Something went wrong. No shifts were closed.',
          customClass: { popup: 'bg-white dark:bg-tileBlack text-black dark:text-white' },
        });
        // The list may be stale (e.g. a new centre or a changed status) - reload it.
        this.fetchData();
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  /** Local date as YYYY-MM-DD (avoids the UTC shift of toISOString). */
  private toDateString(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
}
