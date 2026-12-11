import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import { Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { PermissionService } from '../../../services/roles-permission/permission.service';
import { TokenService } from '../../../services/token/services/token.service';
import { DropdownModule } from 'primeng/dropdown';
import { TooltipModule } from 'primeng/tooltip';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-view-retail-customeres',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgxPaginationModule,
    LoadingSpinnerComponent,
    DropdownModule,
    TooltipModule,
  ],
  templateUrl: './view-retail-customeres.component.html',
  styleUrls: ['./view-retail-customeres.component.css'],
})
export class ViewRetailCustomeresComponent implements OnInit {
  customerObj: Customers[] = [];
  cityArr: City[] = [];
  searchText: string = '';
  isPopupOpen: boolean = false;
  cusObjDetails: Customers = new Customers();

  // ─── Update Credit Balance Popup ───
  isCreditPopupOpen: boolean = false;
  selectedCustomerForCredit: Customers | null = null;
  newCreditLimit: number | null = null;
  isUpdatingCredit: boolean = false;
  readonly MIN_CREDIT_LIMIT = 3500;
  hasData: boolean = false;
  page: number = 1;
  totalItems: number = 0;
  itemsPerPage: number = 10;
  isLoading: boolean = true;
  copiedPhone = false;
  copiedEmail = false;
  showToast: boolean = false;

  // ─── Rating Filter ───
  selectedRatingFilter: string = '';
  selectCityFilter: string = '';


  // ─── Update Rating Popup ───
  isRatingPopupOpen: boolean = false;
  selectedCustomerForRating: Customers | null = null;
  selectedNewRating: string = '';
  isUpdatingRating: boolean = false;
  showRatingToast: boolean = false;

  /** Options shown in the filter dropdown (header bar) */
  ratingFilterOptions = [
    { label: 'X 2 Stars', value: 'VVIP', icon: 'assets/images/ratings/VIP.png' },
    { label: 'X 1 Star', value: 'VIP', icon: 'assets/images/ratings/VIP.png' },
    { label: 'X 1 Star', value: 'COR', icon: 'assets/images/ratings/COR2.png' },
    { label: 'X 1 Star', value: 'NOR', icon: 'assets/images/ratings/NOR.png' },
    { label: 'X 1 Star', value: 'VVP', icon: 'assets/images/ratings/vvp.png' },
  ];

  /** Options shown inside the Update Ratings popup dropdown */
  ratingUpdateOptions = [
    { label: 'X 2 Stars', value: 'VVIP' },
    { label: 'X 1 Star', value: 'VIP' },
    { label: 'X 1 Star', value: 'COR' },
    { label: 'X 1 Star', value: 'NOR' },
    { label: 'X 1 Star', value: 'VVP' },
  ];

  constructor(
    private marketSrv: MarketPlaceService,
    private router: Router,
    public permissionService: PermissionService,
    public tokenService: TokenService
  ) { }

  ngOnInit(): void {
    this.fetchDelevaryCity();
    this.fetchRetailCustomers();
  }

  back(): void {
    this.router.navigate(['/market/action']);
  }

  // ─────────────────────────────────────────
  //  Fetch
  // ─────────────────────────────────────────

  fetchRetailCustomers(
    page: number = this.page,
    limit: number = this.itemsPerPage,
    searchText: string = this.searchText,
    ratingFilter: string = this.selectedRatingFilter,
    cityFilter: string = this.selectCityFilter

  ) {
    this.isLoading = true;

    this.marketSrv
      .fetchAllRetailCustomers(page, limit, searchText, ratingFilter, cityFilter)
      .subscribe(
        (res) => {
          this.customerObj = res.items;
          this.totalItems = res.total;
          this.hasData = res.items.length > 0;
          this.isLoading = false;
        },
        (err) => {
          console.error('Error fetching customers', err);
          this.hasData = false;
          this.isLoading = false;
        }
      );
  }

  // ─────────────────────────────────────────
  //  Pagination / Search / Filter
  // ─────────────────────────────────────────

  onPageChange(event: number) {
    this.page = event;
    this.fetchRetailCustomers();
  }

  onSearch() {
    this.page = 1;
    this.fetchRetailCustomers();
  }

  offSearch() {
    this.searchText = '';
    this.page = 1;
    this.fetchRetailCustomers();
  }

  applyRatingFilter() {
    this.page = 1;
    this.fetchRetailCustomers();
  }

  // ─────────────────────────────────────────
  //  Customer Details Popup
  // ─────────────────────────────────────────

  detailsPop(obj: Customers) {
    this.isPopupOpen = true;
    this.cusObjDetails = obj;
  }

  // ─────────────────────────────────────────
  //  Update Rating Popup
  // ─────────────────────────────────────────

  openUpdateRatingPopup(customer: Customers) {
    this.selectedCustomerForRating = customer;
    this.selectedNewRating = customer.rateofCus ?? '';
    this.isRatingPopupOpen = true;
  }

  closeUpdateRatingPopup() {
    this.isRatingPopupOpen = false;
    this.selectedCustomerForRating = null;
    this.selectedNewRating = '';
  }

  submitUpdateRating() {
    if (!this.selectedCustomerForRating || !this.selectedNewRating) return;

    this.isUpdatingRating = true;

    this.marketSrv
      .updateCustomerRating(this.selectedCustomerForRating.id, this.selectedNewRating)
      .subscribe(
        () => {
          // Update the row in-place so the table refreshes instantly
          const target = this.customerObj.find(
            (c) => c.id === this.selectedCustomerForRating!.id
          );
          if (target) target.rateofCus = this.selectedNewRating;

          this.isUpdatingRating = false;
          this.closeUpdateRatingPopup();

          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: 'Rating updated successfully!',
            confirmButtonText: 'OK',
            customClass: {
              popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
              title: 'font-semibold text-lg',
            },
          });
        },
        (err) => {
          console.error('Error updating rating', err);
          this.isUpdatingRating = false;

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to update rating. Please try again.',
            confirmButtonText: 'OK',
            customClass: {
              popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
              title: 'font-semibold text-lg',
            },
          });
        }
      );
  }

  // ─────────────────────────────────────────
  //  Helpers
  // ─────────────────────────────────────────

  /** Returns the star icon asset path for a given rating code */
  getRatingIcon(rating: string): string {
    const map: Record<string, string> = {
      VVIP: 'assets/images/ratings/VIP.png',
      VIP: 'assets/images/ratings/VIP.png',
      COR: 'assets/images/ratings/COR2.png',
      NOR: 'assets/images/ratings/NOR.png',
      VVP: 'assets/images/ratings/vvp.png',
    };
    return map[rating] ?? '';
  }

  /** Returns the human-readable label for a given rating code */
  getRatingLabel(rating: string): string {
    const map: Record<string, string> = {
      VVIP: 'X 2 Stars',
      VIP: 'X 1 Star',
      COR: 'X 1 Star',
      NOR: 'X 1 Star',
      VVP: 'X 1 Star',
    };
    return map[rating] ?? rating;
  }

  copyToClipboard(text: string, type: 'phone' | 'email') {
    navigator.clipboard.writeText(text).then(() => {
      if (type === 'phone') {
        this.copiedPhone = true;
        setTimeout(() => (this.copiedPhone = false), 2000);
      } else {
        this.copiedEmail = true;
        setTimeout(() => (this.copiedEmail = false), 2000);
      }
    });
  }

  viewOrderDetails(id: string) {
    this.router.navigate(['/market/action/view-order-details', id]);
  }

  trimLeadingSpaces() {
    if (this.searchText?.startsWith(' ')) {
      this.searchText = this.searchText.trimStart();
    }
  }

  checkLeadingSpace(event: any): boolean {
    if (!this.searchText || this.searchText.length === 0) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  preventLeadingSpace(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;
    if (event.key === ' ' && input.selectionStart === 0) {
      event.preventDefault();
    }
  }

  /** Contact is always shown in local form: 0 + number (phone code is ignored). */
  formatContact(phoneNumber: string): string {
    if (!phoneNumber) return '—';
    return phoneNumber.startsWith('0') ? phoneNumber : '0' + phoneNumber;
  }

  openUpdateCreditPopup(customer: Customers) {
    this.selectedCustomerForCredit = customer;
    this.newCreditLimit =
      customer.creditLimit != null ? Math.round(customer.creditLimit) : null;
    this.isCreditPopupOpen = true;
  }

  closeUpdateCreditPopup() {
    this.isCreditPopupOpen = false;
    this.selectedCustomerForCredit = null;
    this.newCreditLimit = null;
  }

  submitUpdateCredit() {
    if (
      !this.selectedCustomerForCredit ||
      this.newCreditLimit === null ||
      this.newCreditLimit === undefined ||
      this.newCreditLimit < this.MIN_CREDIT_LIMIT ||
      !Number.isInteger(this.newCreditLimit)
    )
      return;

    this.isUpdatingCredit = true;

    this.marketSrv
      .updateWholesaleCustomerCreditLimit({
        id: this.selectedCustomerForCredit.id,
        creditLimit: this.newCreditLimit,
      })
      .subscribe(
        () => {
          const target = this.customerObj.find(
            (c) => c.id === this.selectedCustomerForCredit!.id,
          );
          if (target) target.creditLimit = this.newCreditLimit!;

          this.isUpdatingCredit = false;
          this.closeUpdateCreditPopup();

          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: 'Credit limit updated successfully!',
            confirmButtonText: 'OK',
            customClass: {
              popup:
                'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
              title: 'font-semibold text-lg',
            },
          });
        },
        (err) => {
          console.error('Error updating credit balance', err);
          this.isUpdatingCredit = false;

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to update credit balance. Please try again.',
            confirmButtonText: 'OK',
            customClass: {
              popup:
                'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
              title: 'font-semibold text-lg',
            },
          });
        },
      );
  }

  blockInvalidCreditKeys(event: KeyboardEvent): void {
    const blockedKeys = ['-', '+', '.', ',', 'e', 'E'];
    if (blockedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  blockInvalidCreditPaste(event: ClipboardEvent): void {
    // Allow digits, optionally with thousands separators (e.g. "12,500")
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!/^[\d,]+$/.test(pasted.trim())) {
      event.preventDefault();
    }
  }

  /** Display value for the credit input: 12500 -> "12,500" (empty when not set). */
  formatCreditDisplay(value: number | null): string {
    return value === null || value === undefined ? '' : value.toLocaleString('en-US');
  }

  onCreditInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    // Remember how many digits were before the caret, so it stays put after re-formatting
    const caret = input.selectionStart ?? input.value.length;
    const digitsBeforeCaret = input.value.slice(0, caret).replace(/[^0-9]/g, '').length;

    // Keep digits only (commas are display-only), drop leading zeros
    let cleaned = input.value.replace(/[^0-9]/g, '');
    cleaned = cleaned.replace(/^0+(?=\d)/, '');

    // Model stays a plain number - this is what is sent to the backend
    this.newCreditLimit = cleaned ? parseInt(cleaned, 10) : null;

    // Show it comma separated
    const formatted = this.formatCreditDisplay(this.newCreditLimit);
    input.value = formatted;

    // Restore caret after the same number of digits
    let pos = 0;
    let seen = 0;
    while (pos < formatted.length && seen < digitsBeforeCaret) {
      if (/\d/.test(formatted[pos])) seen++;
      pos++;
    }
    input.setSelectionRange(pos, pos);
  }

  fetchDelevaryCity() {
    this.marketSrv.getAllDeliveryCharges().subscribe(
      (res) => {
        this.cityArr = res

      }
    )
  }

  applyCityFilter() {
    console.log('Selected City Filter:', this.selectCityFilter);
    this.page = 1;
    this.fetchRetailCustomers();
  }
}

// ─────────────────────────────────────────
//  Model
// ─────────────────────────────────────────

class Customers {
  id!: string;
  title!: string;
  firstName!: string;
  lastName!: string;
  phoneCode!: string;
  phoneNumber!: string;
  totalOrders!: number;
  cusId!: string;
  created_at!: string;
  email!: string;
  buildingType!: string;
  houseNo!: string;
  streetName!: string;
  city!: string;
  buildingNo!: string;
  buildingName!: string;
  unitNo!: string;
  floorNo!: string;
  AparthouseNo!: string;
  ApartstreetName!: string;
  Apartcity!: string;
  rateofCus?: string;   // 'VVIP' | 'VIP' | 'COR' | 'NOR' | 'VVP'
  nearesCity?: string;
  creditLimit?: number | null;
  companyName?: string; // not returned for retail; keeps the shared credit popup template valid
}

class City {
  id!: string;
  city!: string;
}
