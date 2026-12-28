import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { ViewPackageListService } from '../../../services/market-place/view-package-list.service';
import { TokenService } from '../../../services/token/services/token.service';
import { PermissionService } from '../../../services/roles-permission/permission.service';

@Component({
  selector: 'app-view-addon-package-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DropdownModule,
    CalendarModule,
    LoadingSpinnerComponent,
  ],
  templateUrl: './view-addon-package-list.component.html',
  styleUrl: './view-addon-package-list.component.css',
})
export class ViewAddonPackageListComponent implements OnInit {
  mainId!: number;
  mainName = '';
  addons: any[] = [];
  isLoading = false;
  date: Date | null = null;
  selectedStatus: string | null = null;
  searchtext = '';
  statusOptions = [
    { label: 'All', value: null },
    { label: 'Enabled', value: 'Enabled' },
    { label: 'Disabled', value: 'Disabled' },
  ];
  isPopupVisible = false;
  popUpStatus = '';
  popUpId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private packageService: ViewPackageListService,
    public tokenService: TokenService,
    public permissionService: PermissionService,
  ) {}

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    this.mainId = Number(params.get('id'));
    this.mainName = params.get('name') ?? '';
    this.fetchAddons();
  }

  fetchAddons(): void {
    this.isLoading = true;
    this.packageService.getAddonPackagesByPackageId(this.mainId).subscribe({
      next: (res) => {
        this.addons = res.data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        Swal.fire('Error', 'Failed to fetch add-on packages.', 'error');
      },
    });
  }

  get filteredAddons(): any[] {
    const search = this.searchtext.trim().toLowerCase();
    return this.addons.filter(
      (p) =>
        (!search || p.displayName.toLowerCase().includes(search)) &&
        (!this.selectedStatus || p.status === this.selectedStatus) &&
        (!this.date ||
          (p.defineDate &&
            new Date(p.defineDate).toDateString() ===
              this.date.toDateString())),
    );
  }

  get emptyRows(): number[] {
    return Array(Math.max(0, 7 - this.filteredAddons.length)).fill(0);
  }

  can(permission: string): boolean {
    return (
      this.permissionService.hasPermission(permission) ||
      this.tokenService.getUserDetails().role === '1'
    );
  }

  back(): void {
    this.router.navigate(['/market/action/view-packages-list']);
  }

  open(path: string, id: number): void {
    this.router.navigate([`/market/action/${path}`], { queryParams: { id } });
  }

  viewPackage(id: number): void {
    this.router.navigate([`/market/action/view-package-details/${id}`]);
  }

  editPackage(id: number): void {
    this.router.navigate([`/market/action/edit-packages/${id}`]);
  }

  disablePopup(pkg: any): void {
    this.popUpId = pkg.id;
    this.popUpStatus = pkg.status === 'Enabled' ? 'Disabled' : 'Enabled';
    this.isPopupVisible = true;
  }

  changeStatus(): void {
    this.packageService
      .changePackageStatus({ id: this.popUpId, status: this.popUpStatus })
      .subscribe({
        next: (res) => {
          this.isPopupVisible = false;
          if (res.status) {
            Swal.fire(
              'Success',
              'Package status updated successfully',
              'success',
            );
            this.fetchAddons();
          } else {
            Swal.fire('Error', 'Failed to update package status', 'error');
          }
        },
        error: () =>
          Swal.fire('Error', 'Failed to update package status', 'error'),
      });
  }
}
