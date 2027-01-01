import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { PermissionService } from '../../../services/roles-permission/permission.service';
import { TokenService } from '../../../services/token/services/token.service';

@Component({
  selector: 'app-view-coupen',
  standalone: true,
  imports: [
    CommonModule,
    NgxPaginationModule,
    DropdownModule,
    FormsModule,
    CalendarModule,
    LoadingSpinnerComponent,
  ],
  providers: [DatePipe],
  templateUrl: './view-coupen.component.html',
  styleUrl: './view-coupen.component.css',
})
export class ViewCoupenComponent implements OnInit {
  isLoading = true;
  coupenObj!: Coupen[];
  hasData: boolean = true;
  checkDelete: boolean = false;

  selectedCategory: CouponCategory = 'Promos';
  selectedStatus: any | null = null;
  selectedUsedStatus: any | null = null;
  selectedSellingStatus: any | null = null;
  selectedType: any | null = null;
  searchText: string | null = null;

  page: number = 1;
  totalItems: number = 0;
  itemsPerPage: number = 10;

  Status = [{ name: 'Enabled' }, { name: 'Disabled' }];
  UsedStatus = [{ name: 'Yes' }, { name: 'No' }];
  SellingStatus = [{ name: 'Sold' }, { name: 'Not Sold' }];
  Types = [
    { name: 'Percentage' },
    { name: 'Fixed Amount' },
    { name: 'Free Delivery' },
  ];

  constructor(
    private marketSrv: MarketPlaceService,
    private router: Router,
    public permissionService: PermissionService,
    public tokenService: TokenService,
  ) {}

    private readonly allTabs: { key: CouponCategory; label: string; permission: string }[] = [
    { key: 'Promos', label: 'Promos', permission: 'View promos' },
    { key: 'Vouchers', label: 'Vouchers', permission: 'View vouchers' },
    { key: 'Giveaway', label: 'Giveaway Vouchers', permission: 'View giveaway vouchers' },
    { key: 'Selling', label: 'Selling Vouchers', permission: 'View selling vouchers' },
  ];

  visibleTabs: { key: CouponCategory; label: string; permission: string }[] = [];

  back(): void {
    this.router.navigate(['market/action']);
  }

  private readonly statusPermissions: Record<CouponCategory, string> = {
    Promos: 'Status promos',
    Vouchers: 'Status vouchers',
    Giveaway: 'Status giveaway vouchers',
    Selling: 'Status selling vouchers',
  };

  canEditStatus(): boolean {
    return this.hasAccess(this.statusPermissions[this.selectedCategory]);
  }

  canSell(): boolean {
    return this.hasAccess('Sell vouchers');
  }

    ngOnInit(): void {
    this.visibleTabs = this.allTabs.filter((tab) => this.hasAccess(tab.permission));

    if (!this.visibleTabs.length) {
      this.isLoading = false;
      return;
    }

    // Open the first tab this user is allowed to see
    this.selectedCategory = this.visibleTabs[0].key;
    this.fetchAllCoupon();
  }

  hasAccess(permission: string): boolean {
    return (
      this.tokenService.getUserDetails().role === '1' ||
      this.permissionService.hasPermission(permission)
    );
  }

  get totalLabel(): string {
    const labels: Record<CouponCategory, string> = {
      Promos: 'Promos',
      Vouchers: 'Vouchers',
      Giveaway: 'Giveaway Vouchers',
      Selling: 'Selling Vouchers',
    };
    const label = labels[this.selectedCategory];
    return `All ${label} (${String(this.totalItems).padStart(2, '0')})`;
  }

  switchCategory(category: CouponCategory) {
    if (this.selectedCategory === category) return;

    this.selectedCategory = category;
    this.selectedType = null;
    this.selectedStatus = null;
    this.selectedUsedStatus = null;
    this.selectedSellingStatus = null;
    this.searchText = '';
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  fetchAllCoupon(page: number = 1, limit: number = this.itemsPerPage) {
    const status = this.selectedStatus?.name || '';
    const types =
      this.selectedCategory === 'Promos' ? this.selectedType?.name || '' : '';
    const search = this.searchText || '';
    const usedStatus =
      this.selectedCategory === 'Giveaway' ||
      this.selectedCategory === 'Selling'
        ? this.selectedUsedStatus?.name || ''
        : '';
    const sellingStatus =
      this.selectedCategory === 'Selling'
        ? this.selectedSellingStatus?.name || ''
        : '';
    this.isLoading = true;
    this.hasData = true;
    this.marketSrv
      .getAllCoupen(
        page,
        limit,
        this.selectedCategory,
        status,
        types,
        search,
        usedStatus,
        sellingStatus,
      )
      .subscribe(
        (res) => {
          this.coupenObj = res.items;
          this.totalItems = res.total;
          this.hasData = res.items.length > 0;
          this.checkDelete = false;

          this.isLoading = false;
        },
        (error) => {
          console.error('Error fetching coupons:', error);
          this.coupenObj = [];
          this.totalItems = 0;
          this.hasData = false;
          this.checkDelete = false;
          this.isLoading = false;
          Swal.fire('Error', 'Failed to load coupons', 'error');
        },
      );
  }

  searchCode() {
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  clearSearch() {
    this.searchText = '';
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  onPageChange(event: number) {
    this.page = event;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  applyFilterStatus() {
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  applyFilterType() {
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  applyFilterUsedStatus() {
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  applyFilterSellingStatus() {
    this.page = 1;
    this.fetchAllCoupon(this.page, this.itemsPerPage);
  }

  /** Giveaway and selling vouchers are single-use: once used, they are locked. */
  isVoucherUsed(item: Coupen): boolean {
    return (
      (this.selectedCategory === 'Giveaway' ||
        this.selectedCategory === 'Selling') &&
      Number(item.usedCount || 0) >= 1
    );
  }

  /** Backend sends isSoild as 0 or 1 (may arrive as a string). */
  isAlreadySold(item: Coupen): boolean {
    return Number(item.isSoild) === 1;
  }

  markAsSold(item: Coupen) {
    if (this.isAlreadySold(item)) return;

    if (item.status === 'Disabled') {
      Swal.fire({
        title: 'Action Denied!',
        text: 'Please enable the voucher before selling it.',
        confirmButtonText: 'Close',
        buttonsStyling: false,
        customClass: {
          popup: 'rounded-2xl py-6 dark:bg-[#272F45]',
          title: 'text-lg font-bold text-black dark:text-white',
          htmlContainer: 'text-black dark:text-[#B1B1B1]',
          confirmButton: 'bg-[#A8B0C6] text-white px-8 py-2 rounded-lg',
        },
      });
      return;
    }

    Swal.fire({
      title: 'Please Confirm!',
      text: `Are you sure you want to mark voucher : ${item.code} as sold?`,
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: 'Yes, Mark as Sold',
      cancelButtonText: 'No, Go Back',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-2xl py-6 dark:bg-[#272F45]',
        title: 'text-lg font-bold text-black dark:text-white',
        htmlContainer: 'text-black dark:text-[#B1B1B1]',
        actions: 'gap-4',
        confirmButton: 'bg-[#3980C0] text-white px-8 py-2 rounded-lg',
        cancelButton: 'bg-[#767A94] text-white px-8 py-2 rounded-lg',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.marketSrv.markCoupenAsSold(item.id).subscribe(
          (res: any) => {
            this.fetchAllCoupon(this.page, this.itemsPerPage);
            Swal.fire({
              title: res.status ? 'Success!' : 'Error!',
              text: res.status
                ? `Voucher ${item.code} marked as sold successfully.`
                : res.message,
              icon: res.status ? 'success' : 'error',
              timer: 2000,
              showConfirmButton: false,
              customClass: {
                popup: 'rounded-2xl py-6 dark:bg-[#272F45]',
                title: 'text-lg font-bold text-black dark:text-white',
                htmlContainer: 'text-black dark:text-[#B1B1B1]',
              },
            });
          },
          (error: any) => {
            console.error('Error marking coupon as sold:', error);
            this.isLoading = false;
            Swal.fire(
              'Error!',
              error.error?.error || 'Failed to mark the voucher as sold.',
              'error',
            );
          },
        );
      }
    });
  }

  getDiscountValue(item: Coupen): number | string {
    if (item.type === 'Fixed Amount') {
      if (
        item.fixDiscount === null ||
        item.fixDiscount === undefined ||
        item.fixDiscount === ''
      ) {
        return '--';
      }

      return Number(item.fixDiscount).toLocaleString('en-US', {
        maximumFractionDigits: 2,
      });
    }

    if (item.type === 'Percentage') {
      return item.percentage ?? '--';
    }

    return '--';
  }

  deleteCoupon(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this Coupon? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.marketSrv.deleteCoupenById(id).subscribe(
          (data: boolean) => {
            if (data) {
              Swal.fire('Deleted!', 'The Coupon has been deleted.', 'success');
              this.page = 1;
              this.fetchAllCoupon(this.page, this.itemsPerPage);
            } else {
              Swal.fire(
                'Failed!',
                'The coupon could not be deleted. Please try again later.',
                'error',
              );
              this.isLoading = false;
            }
          },
          (error: any) => {
            console.error('Error deleting coupon:', error);
            Swal.fire(
              'Error!',
              'There was an error deleting the coupon.',
              'error',
            );
            this.isLoading = false;
          },
        );
      }
    });
  }

  deleteAllCoupon() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete all Coupons? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.marketSrv.deleteAllCoupen().subscribe(
          (data: boolean) => {
            if (data) {
              Swal.fire(
                'Deleted!',
                'All Coupons have been deleted.',
                'success',
              );
              this.page = 1;
              this.fetchAllCoupon(this.page, this.itemsPerPage);
            } else {
              Swal.fire(
                'Failed!',
                'The Coupons could not be deleted. Please try again later.',
                'error',
              );
              this.isLoading = false;
            }
          },
          (error: any) => {
            console.error('Error deleting all coupons:', error);
            Swal.fire(
              'Error!',
              'There was an error deleting the coupons.',
              'error',
            );
            this.isLoading = false;
          },
        );
      }
    });
  }

  navPath(path: string): void {
    this.router.navigate([path]);
  }

  naviagteCoupon(id: number) {
    this.router.navigate([`market/action/edit-coupen/${id}`]);
  }

  onSearchInput(event: any): void {
    const input = event.target;
    const originalValue = input.value;
    const trimmedValue = originalValue.trimStart();

    if (originalValue !== trimmedValue) {
      this.searchText = trimmedValue;
      input.value = trimmedValue;
      const cursorPosition =
        input.selectionStart - (originalValue.length - trimmedValue.length);
      setTimeout(() => {
        input.setSelectionRange(cursorPosition, cursorPosition);
      }, 0);
    } else {
      this.searchText = trimmedValue;
    }
  }

  toggleStatus(item: Coupen) {
    if (item.status === 'Finished' || this.isVoucherUsed(item)) return;

    const newStatus = item.status === 'Enabled' ? 'Disabled' : 'Enabled';
    const action = newStatus === 'Enabled' ? 'Enable' : 'Disable';

    Swal.fire({
      title: 'Please Confirm!',
      text: `Are you sure you want to ${action} this coupon?`,
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: `Yes, ${action}`,
      cancelButtonText: 'No, Go Back',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-2xl py-6 dark:bg-[#272F45]',
        title: 'text-lg font-bold text-black dark:text-white',
        htmlContainer: 'text-black dark:text-[#B1B1B1]',
        actions: 'gap-4',
        confirmButton: 'bg-[#3980C0] text-white px-8 py-2 rounded-lg',
        cancelButton: 'bg-[#767A94] text-white px-8 py-2 rounded-lg',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.isLoading = true;
        this.marketSrv.updateCoupenStatus(item.id, newStatus).subscribe(
          () => {
            this.fetchAllCoupon(this.page, this.itemsPerPage);

            Swal.fire({
              title: 'Success!',
              text: `Coupon ${newStatus === 'Enabled' ? 'enabled' : 'disabled'} successfully.`,
              icon: 'success',
              timer: 2000,
              showConfirmButton: false,
              buttonsStyling: false,
              customClass: {
                popup: 'rounded-2xl py-6 dark:bg-[#272F45]',
                title: 'text-lg font-bold text-black dark:text-white',
                htmlContainer: 'text-black dark:text-[#B1B1B1]',
              },
            });
          },
          (error: any) => {
            console.error('Error updating coupon status:', error);
            this.isLoading = false;
            Swal.fire('Error!', 'Failed to update the coupon status.', 'error');
          },
        );
      }
    });
  }
}

type CouponCategory = 'Promos' | 'Vouchers' | 'Giveaway' | 'Selling';

class Coupen {
  id!: number;
  code!: string;
  category!: string;
  type!: string;
  percentage!: number;
  fixDiscount!: number | string | null;
  status!: string;
  checkLimit!: string;
  allowCount!: number;
  usedCount!: number;
  isSoild?: boolean | number;
  startDate!: string;
  endDate!: string;
  createdAt!: string;
  modifiedAt!: string;
  modifiedBy!: string | null;
  applicatedTo!: string;
}
