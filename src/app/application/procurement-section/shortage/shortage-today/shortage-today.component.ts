import { Component, OnInit, Input } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';
import { ProcumentsService } from '../../../../services/procuments/procuments.service';
import { LoadingSpinnerComponent } from "../../../../components/loading-spinner/loading-spinner.component"; // adjust path/name as needed
import { TokenService } from '../../../../services/token/services/token.service';
import { PermissionService } from '../../../../services/roles-permission/permission.service';

interface AssignmentRecord {
  qty: number;
  centreLabel: string;
  ceiling: number;
}

interface ShortageItem {
  id: number;
  name: string;
  image: string;
  shortageQty: number;
  assignedQty: number;
  marketPrice: number;
  assignments: AssignmentRecord[];
}

@Component({
  selector: 'app-shortage-today',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './shortage-today.component.html',
  styleUrl: './shortage-today.component.css',
})
export class ShortageTodayComponent implements OnInit {
  /** When true, rendered inside another page: hides its own Back button and outer card. */
  @Input() embedded = false;

  shortages: ShortageItem[] = [];

  isLoading = false;

  constructor(
    private location: Location,
    private router: Router,
    private procumentService: ProcumentsService,
    public tokenService: TokenService,
    public permissionService: PermissionService,
  ) { }

  get shortageCount(): number {
    return this.shortages.length;
  }

  ngOnInit(): void {
    this.fetchShortageDetails();
  }

  fetchShortageDetails(): void {
    this.isLoading = true;
    this.procumentService.getShortageDetails().subscribe({
      next: (res: any) => {
        const data = Array.isArray(res) ? res : res?.data || [];
        this.shortages = data.map((item: any) => ({
          id: item.id,
          name: item.displayName,
          image: item.image,
          shortageQty: item.shortageQty,
          assignedQty: item.totalAssignedQty,
          unit: item.unitType || 'kg',
          marketPrice: item.buyPrice,
          assignments: [],
        }));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching shortage details:', err);
        this.isLoading = false;
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  onView(item: ShortageItem): void {
    this.router.navigate(['procurement/shortage-assign', item.id]);
  }

  // Max 3 decimal places, trailing zeros removed (12.3456 -> 12.346, 12.5 -> 12.5, 12 -> 12)
  formatNumber(value: number | string | null | undefined): string {
    const num = Number(value);
    if (value === null || value === undefined || isNaN(num)) {
      return '0';
    }
    return num.toFixed(3).replace(/\.?0+$/, '');
  }
}