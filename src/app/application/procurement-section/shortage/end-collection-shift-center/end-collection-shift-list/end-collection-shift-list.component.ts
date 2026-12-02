import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

/** Presentational list of open collection centre shifts. Data and actions live in the parent. */
@Component({
  selector: 'app-end-collection-shift-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './end-collection-shift-list.component.html',
  styleUrl: './end-collection-shift-list.component.css',
})
export class EndCollectionShiftListComponent {
  @Input() shifts: ICollectionEndShift[] = [];

  isReady(shift: ICollectionEndShift): boolean {
    return Number(shift.isEnded) === 1;
  }

  /** Day of month with ordinal suffix, e.g. 1st, 2nd, 29th. */
  dayWithSuffix(value: string | Date): { day: number; suffix: string } {
    const day = new Date(value).getDate();
    let suffix = 'th';
    if (day < 11 || day > 13) {
      suffix = ['th', 'st', 'nd', 'rd'][day % 10] ?? 'th';
    }
    return { day, suffix };
  }
}

export interface ICollectionEndShift {
  id: number;
  comCenId: number;
  regCode: string;
  centerName: string;
  empId: string | null;
  officerName: string | null;
  isClosed: number;
  isEnded: number;
  assignDate: string;
  reqAt: string | null;
}
