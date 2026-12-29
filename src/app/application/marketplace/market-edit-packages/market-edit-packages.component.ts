import { Component } from '@angular/core';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-market-edit-packages',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LoadingSpinnerComponent,
    DropdownModule,
    CalendarModule,
  ],
  templateUrl: './market-edit-packages.component.html',
  styleUrl: './market-edit-packages.component.css',
})
export class MarketEditPackagesComponent {
  packageId!: number;

  packageObj: Package = new Package();
  productTypeObj: ProductType[] = [];
  error!: string;

  selectedImage: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;
  selectedFileName!: string;
  isLoading: boolean = false;

  // What each price input shows: "2,000.00" when not focused, the raw number while editing
  priceDisplay: Record<PriceField, string> = {
    packagePrice: '',
    quarterlyPrice: '',
    halfYearPrice: '',
    annualPrice: '',
    productPrice: '',
    packageFee: '',
    serviceFee: '',
  };

  // Dates before today cannot be picked for Start / End Date
  today: Date = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  // Dates as saved when the package was loaded. PrimeNG's calendar blanks a value
  // that is earlier than its minDate, so a saved date in the past must stay allowed.
  private originalStartDate: Date | null = null;
  private originalEndDate: Date | null = null;

  // Start Date: no earlier than today, except the date already saved
  get startDateMin(): Date {
    const saved = this.originalStartDate;
    return saved && saved < this.today ? saved : this.today;
  }

  // End Date: no earlier than the Start Date, and no earlier than today
  // (except the date already saved)
  get endDateMin(): Date {
    const saved = this.originalEndDate;
    const floor = saved && saved < this.today ? saved : this.today;
    const start = this.packageObj.startDate;
    return start && start > floor ? start : floor;
  }

  private rememberOriginalDates(): void {
    this.originalStartDate = this.packageObj.startDate || null;
    this.originalEndDate = this.packageObj.endDate || null;
  }

  packageTypeOptions = [
    { label: 'One Time Package', value: 'One Time' },
    { label: 'Recurring Package', value: 'Recurring' },
  ];

  submitAttempted = false;
  tierTouched: Partial<Record<TierPriceField, boolean>> = {};

  // Total Price must be > 0 and not less than Price of Products.
  // Returns '' when valid or not entered yet (the "required" check is separate).
  tierPriceError(tier: PricingTier): string {
    if (this.isEmptyValue(this.packageObj[tier.priceField])) return '';
    const price = Number(this.packageObj[tier.priceField]);
    if (!(price > 0)) return 'must be greater than 0';
    const productPrice = Number(this.packageObj.productPrice);
    if (!this.isEmptyValue(this.packageObj.productPrice) && productPrice > 0 && price < productPrice) {
      return `cannot be less than Price of Products (Rs. ${this.formatAmount(productPrice)})`;
    }
    return '';
  }

  showTierError(tier: PricingTier): boolean {
    return (!!this.tierTouched[tier.priceField] || this.submitAttempted) && !!this.tierPriceError(tier);
  }

  private formatAmount(value: number): string {
    return (value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  get isAddon(): boolean {
    return this.packageObj.useOfPack === 'Add-on';
  }

  // Add-on packages show only the Single Add-on tier;
  // One Time packages show only the Single tier; Recurring shows all four.
  get visibleTiers(): PricingTier[] {
    if (this.isAddon) return [ADDON_TIER];
    return this.packageObj.packageType === 'Recurring'
      ? PRICING_TIERS
      : PRICING_TIERS.filter((t) => !t.recurringOnly);
  }

  constructor(
    private marketSrv: MarketPlaceService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  /**
   * Where Back / Cancel go: the related main package's add-ons list for an add-on
   * (that page needs ?id=&name=), otherwise the packages list.
   */
  private goToPackageList(): void {
    const main = this.packageObj.relatedMainPackage;
    if (this.isAddon && main?.id) {
      this.router.navigate(['/market/action/view-package-addons'], {
        queryParams: { id: main.id, name: main.displayName ?? '' },
      });
    } else {
      this.router.navigate(['/market/action/view-packages-list']);
    }
  }

  back(): void {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'You may lose the added data after going back!',
      showCancelButton: true,
      confirmButtonText: 'Yes, Go Back',
      cancelButtonText: 'No, Stay Here',
      customClass: {
        popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
        title: 'font-semibold',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.goToPackageList();
      }
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params && params['id']) {
        this.packageId = +params['id'];

        if (this.packageId) {
          this.isLoading = true;
          forkJoin({
            productTypes: this.marketSrv.fetchProductTypes(),
            packageDetails: this.marketSrv.getPackageById(this.packageId),
          }).subscribe(
            ({ productTypes, packageDetails }) => {
              this.productTypeObj = productTypes.data;

              this.packageObj = packageDetails;
              // Older packages may have no type saved: fall back to Recurring
              this.packageObj.packageType = packageDetails.packageType || 'Recurring';
              this.packageObj.useOfPack =
                packageDetails.useOfPack === 'Add-on' ? 'Add-on' : 'Main';
              // Add-ons are always Recurring
              if (this.packageObj.useOfPack === 'Add-on') {
                this.packageObj.packageType = 'Recurring';
              }
              this.packageObj.startDate = packageDetails.startDate
                ? new Date(packageDetails.startDate)
                : (null as any);
              this.packageObj.endDate = packageDetails.endDate
                ? new Date(packageDetails.endDate)
                : (null as any);
              this.rememberOriginalDates();
              this.selectedImage = this.packageObj.imageUrl;

              this.packageObj.packageItems.sort((a, b) => {
                const nameA = a.typeName?.toLowerCase() || '';
                const nameB = b.typeName?.toLowerCase() || '';
                return nameA.localeCompare(nameB);
              });

              this.mergeIsValidWithPackageItems();

              this.calculateApproximatedPrice();
              this.initPriceDisplay();
              this.isLoading = false;
            },
            (error) => {
              console.error('Error loading package data', error);
              this.error = 'Failed to load package data';
              this.isLoading = false;
            },
          );
        } else {
          console.error('No package ID provided');
          this.error = 'No package ID provided';
        }
      } else {
        console.error('Params are undefined');
        this.error = 'Failed to retrieve route parameters';
      }
    });
  }

  getPackageDetails() {
    this.marketSrv.getPackageById(this.packageId).subscribe((res) => {

      this.packageObj = res;
      this.packageObj.startDate = res.startDate
        ? new Date(res.startDate)
        : (null as any);
      this.packageObj.endDate = res.endDate
        ? new Date(res.endDate)
        : (null as any);
      this.rememberOriginalDates();
      this.selectedImage = this.packageObj.imageUrl;

      // ✅ Sort items by typeName alphabetically
      this.packageObj.packageItems.sort((a, b) => {
        const nameA = a.typeName?.toLowerCase() || '';
        const nameB = b.typeName?.toLowerCase() || '';
        return nameA.localeCompare(nameB);
      });
    });
  }

  getProductTypes() {
    this.marketSrv.fetchProductTypes().subscribe((res) => {
      this.productTypeObj = res.data;

    });
  }

  // Package name: strip leading spaces and capitalize the first letter of every word
  onDisplayNameChange(event: any): void {
    const input = event.target as HTMLInputElement;
    const caret = input.selectionStart;
    const raw = input.value;
    const trimmed = raw.replace(/^\s+/, '');
    const removed = raw.length - trimmed.length;
    const value = trimmed.replace(/(^|\s)(\S)/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
    this.packageObj.displayName = value;
    if (input.value !== value) {
      input.value = value;
      if (caret !== null) {
        const pos = Math.max(0, caret - removed);
        input.setSelectionRange(pos, pos);
      }
    }
  }

  preventNegative(event: any): void {
    const value = parseFloat(event.target.value);
    if (value < 0) {
      event.target.value = 0;
      event.target.dispatchEvent(new Event('input'));
    }
  }

  async onSubmit() {
    this.isLoading = true;
    this.submitAttempted = true;
    let errorMessage = '';

    if (!this.packageObj.displayName)
      errorMessage += 'Display Package Name is required.<br>';
    if (!this.packageObj.description)
      errorMessage += 'Description is required.<br>';
    // Total prices: Single always, plus 3/6/12 months for Recurring packages
    for (const tier of this.visibleTiers) {
      if (this.isEmptyValue(this.packageObj[tier.priceField]))
        errorMessage += `${tier.label} Total Price is required.<br>`;
      else if (this.tierPriceError(tier))
        errorMessage += `${tier.label} Total Price ${this.tierPriceError(tier)}.<br>`;
    }

    if (errorMessage || !this.packageObj.productPrice ||
      this.isEmptyValue(this.packageObj.packageFee) ||
      this.isEmptyValue(this.packageObj.serviceFee) ||
      !this.selectedImage ||
      !this.packageObj.packageType ||
      !this.packageObj.startDate ||
      (this.packageObj.packageType === 'One Time' && !this.packageObj.endDate) ||
      this.isEndBeforeStart()
    ) {
      if (!this.packageObj.productPrice)
        errorMessage += 'Product price is required.<br>';
      if (this.isEmptyValue(this.packageObj.packageFee))
        errorMessage += 'Package fee is required.<br>';
      if (this.isEmptyValue(this.packageObj.serviceFee))
        errorMessage += 'Service fee is required.<br>';
      if (!this.selectedImage) errorMessage += 'Package Image is required.<br>';
      if (!this.packageObj.packageType)
        errorMessage += 'Package Type is required.<br>';
      if (this.packageObj.packageType && !this.packageObj.startDate)
        errorMessage += 'Start Date is required.<br>';
      if (
        this.packageObj.packageType === 'One Time' &&
        !this.packageObj.endDate
      )
        errorMessage += 'End Date is required.<br>';
      if (this.isEndBeforeStart())
        errorMessage += 'End Date cannot be before Start Date.<br>';

      Swal.fire({
        icon: 'error',
        title: 'Missing Required Fields',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
          title: 'font-semibold',
          confirmButton:
            'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
          htmlContainer: 'text-left', // keeps multiline HTML aligned nicely
        },
      });

      this.isLoading = false;
      return;
    }
    const hasValidQty = this.packageObj.packageItems.some(
      (item) => item.qty !== null && item.qty > 0,
    );

    if (!hasValidQty) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Input',
        text: 'At least one Product Type must have a quantity greater than 0.',
        confirmButtonText: 'OK',
      });
      this.isLoading = false;
      return;
    }

    // Subscription prices only apply to Main Recurring packages (not add-ons)
    const isRecurring =
      this.packageObj.packageType === 'Recurring' && !this.isAddon;
    const payload: any = {
      ...this.packageObj,
      startDate: this.toDateString(this.packageObj.startDate),
      endDate: this.toDateString(this.packageObj.endDate),
      // Subscription prices/profits only apply to Recurring packages
      quarterlyPrice: isRecurring ? this.packageObj.quarterlyPrice : null,
      halfYearPrice: isRecurring ? this.packageObj.halfYearPrice : null,
      annualPrice: isRecurring ? this.packageObj.annualPrice : null,
      quarterlyProfit: isRecurring ? this.packageObj.quarterlyProfit : null,
      halfYearProfit: isRecurring ? this.packageObj.halfYearProfit : null,
      annualProfit: isRecurring ? this.packageObj.annualProfit : null,
    };

    try {
      this.isLoading = true;
      this.marketSrv
        .editPackage(payload, this.selectedImage, this.packageId)
        .subscribe(
          (res) => {
            if (res.status) {
              Swal.fire({
                icon: 'success',
                title: 'Package Updated',
                text: 'The package was updated successfully!',
                confirmButtonText: 'OK',
                customClass: {
                  popup:
                    'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                  title: 'font-semibold',
                  confirmButton:
                    'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
                },
              }).then(() => {
                this.packageObj = new Package();
                if (res.packageId)
                  this.router.navigate(['/market/action/define-package-view'], {
                    queryParams: { id: res.packageId },
                  });
                else
                  this.router.navigate(['/market/action/view-packages-list']);
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Package Name Exists',
                text: res.message,
                confirmButtonText: 'OK',
                customClass: {
                  popup:
                    'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                  title: 'font-semibold',
                  confirmButton:
                    'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
                },
              });
            }
            this.isLoading = false;
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: 'An Error Occurred',
              text: 'There was an error while updating the package. Please try again later.',
              confirmButtonText: 'OK',
            });
            this.isLoading = false;
          },
        );
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'An Error Occurred',
        text: 'There was an error checking the package name. Please try again later.',
        confirmButtonText: 'OK',
      });
      this.isLoading = false;
    }
  }

  onCancel() {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'You may lose the added data after canceling!',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'No, Keep Editing',
      customClass: {
        popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
        title: 'font-semibold',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.goToPackageList();
        this.packageObj = new Package();
      }
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        Swal.fire('Error', 'File size should not exceed 5MB', 'error');
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        Swal.fire('Error', 'Only JPEG, JPG and PNG files are allowed', 'error');
        return;
      }

      this.selectedFile = file;
      this.packageObj.image = file;
      this.selectedFileName = file.name;
      this.packageObj.selectedFileName = file.name;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  triggerFileInput(event: Event): void {
    event.preventDefault();
    const fileInput = document.getElementById('imageUpload');
    fileInput?.click();
  }

  calculateApproximatedPrice() {
    const productPrice = Number(this.packageObj.productPrice) || 0.0;
    const serviceFee = Number(this.packageObj.serviceFee) || 0.0;
    const packageFee = Number(this.packageObj.packageFee) || 0.0;

    this.packageObj.approximatedPrice =
      productPrice + (serviceFee + packageFee);

    // Profit = Total Price - (Price of Products + Packaging Fee + Service Fee),
    // per tier. Only calculated once the three costs and that tier's price are entered.
    const costsEntered = [
      this.packageObj.productPrice,
      this.packageObj.packageFee,
      this.packageObj.serviceFee,
    ].every((v) => !this.isEmptyValue(v));
    const totalCost = productPrice + packageFee + serviceFee;
    for (const tier of PRICING_TIERS) {
      if (costsEntered && !this.isEmptyValue(this.packageObj[tier.priceField])) {
        const price = Number(this.packageObj[tier.priceField]) || 0.0;
        this.packageObj[tier.profitField] = Math.round((price - totalCost) * 100) / 100;
      } else {
        this.packageObj[tier.profitField] = null;
      }
    }


    return this.packageObj.approximatedPrice;
  }

  blockArrowKeys(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.charCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  allowDecimalNumbers(event: KeyboardEvent): boolean {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const key = event.key;

    // Allow: backspace, delete, tab, escape, enter
    if ([8, 9, 13, 27].includes(event.keyCode)) {
      return true;
    }

    // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if (
      (event.ctrlKey || event.metaKey) &&
      [65, 67, 86, 88].includes(event.keyCode)
    ) {
      return true;
    }

    // Allow: left arrow, right arrow, home, end
    if ([37, 39, 36, 35].includes(event.keyCode)) {
      return true;
    }

    // Only allow numbers and one decimal point
    if ((event.keyCode < 48 || event.keyCode > 57) && event.keyCode !== 46) {
      event.preventDefault();
      return false;
    }

    // Check for existing decimal point
    if (event.key === '.' && value.includes('.')) {
      event.preventDefault();
      return false;
    }

    // If there's already a decimal point, limit to 2 decimal places
    if (value.includes('.')) {
      const decimalParts = value.split('.');
      if (decimalParts[1].length >= 2) {
        event.preventDefault();
        return false;
      }
    }

    return true;
  }

  trackByFn(index: number, item: any): any {
    return item.productTypeId;
  }

  validateDecimalInput(event: any): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Remove any invalid characters
    value = value.replace(/[^0-9.]/g, '');

    // Handle cases with multiple decimal points
    const decimalParts = value.split('.');
    if (decimalParts.length > 2) {
      value = decimalParts[0] + '.' + decimalParts.slice(1).join('');
    }

    // Ensure maximum of 2 decimal places
    if (decimalParts.length === 2) {
      value = decimalParts[0] + '.' + decimalParts[1].slice(0, 2);
    }

    // Update the input value
    input.value = value;

    // Update the model (input name === price field name)
    const field = input.name as PriceField;
    if (field === 'productPrice') {
      this.packageObj.productPrice = value ? parseFloat(value) : 0;
    } else if (PRICE_FIELDS.includes(field)) {
      this.packageObj[field] = value ? parseFloat(value) : (null as any);
    }

    this.calculateApproximatedPrice();
  }

  private formatPrice(value: number): string {
    return (value || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Show the loaded prices with 2 decimal places
  private initPriceDisplay(): void {
    for (const field of PRICE_FIELDS) {
      const value = this.packageObj[field];
      this.priceDisplay[field] = this.isEmptyValue(value) ? '' : this.formatPrice(Number(value));
    }
  }

  onPriceInput(event: Event, field: PriceField): void {
    const input = event.target as HTMLInputElement;
    let clean = input.value.replace(/[^0-9.]/g, '');
    const [intPart, ...rest] = clean.split('.');
    clean = rest.length ? `${intPart}.${rest.join('').slice(0, 2)}` : intPart;

    input.value = clean;
    this.priceDisplay[field] = clean;
    this.packageObj[field] = clean ? parseFloat(clean) || 0 : (null as any);
    this.calculateApproximatedPrice();
  }

  onPriceFocus(field: PriceField): void {
    const value = this.packageObj[field];
    this.priceDisplay[field] = this.isEmptyValue(value) ? '' : String(value);
  }

  onPriceBlur(field: PriceField): void {
    const value = this.packageObj[field];
    this.priceDisplay[field] = this.isEmptyValue(value) ? '' : this.formatPrice(Number(value));
    this.calculateApproximatedPrice();
  }

  onPackageTypeChange(): void {
    if (this.packageObj.packageType === 'Recurring') {
      this.packageObj.endDate = null as any;
    } else {
      // Subscription tiers are hidden for One Time packages: clear them
      for (const tier of PRICING_TIERS.filter((t) => t.recurringOnly)) {
        this.packageObj[tier.priceField] = null as any;
        this.priceDisplay[tier.priceField] = '';
      }
      this.calculateApproximatedPrice();
    }
  }

  private isEndBeforeStart(): boolean {
    return (
      this.packageObj.packageType === 'One Time' &&
      !!this.packageObj.startDate &&
      !!this.packageObj.endDate &&
      this.packageObj.endDate < this.packageObj.startDate
    );
  }

  onStartDateChange(): void {
    if (
      this.packageObj.endDate &&
      this.packageObj.startDate &&
      this.packageObj.endDate < this.packageObj.startDate
    ) {
      this.packageObj.endDate = null as any;
    }
  }

  hasInvalidProductTypeQty(): boolean {
    return this.packageObj.packageItems.some(
      (item) =>
        Number(item.isValid) === 0 &&
        item.qty !== null &&
        item.qty !== undefined &&
        Number(item.qty) !== 0,
    );
  }

  mergeIsValidWithPackageItems(): void {
    this.packageObj.packageItems.forEach((item) => {
      const matchedType = this.productTypeObj.find(
        (pt: any) => pt.id === item.productTypeId,
      );
      item.isValid = matchedType ? Number(matchedType.isValid) : 1;
    });
  }

  isInvalidType(isValid: number | string): boolean {
    return Number(isValid) === 0;
  }

  private isEmptyValue(value: any): boolean {
    return value === null || value === undefined || value === '';
  }

  private toDateString(d: Date | null | undefined): string | null {
    if (!d) return null;
    const date = new Date(d);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}

type TierPriceField = 'packagePrice' | 'quarterlyPrice' | 'halfYearPrice' | 'annualPrice';
type TierProfitField = 'profit' | 'quarterlyProfit' | 'halfYearProfit' | 'annualProfit';
type PriceField = TierPriceField | 'productPrice' | 'packageFee' | 'serviceFee';

const PRICE_FIELDS: PriceField[] = [
  'packagePrice', 'quarterlyPrice', 'halfYearPrice', 'annualPrice',
  'productPrice', 'packageFee', 'serviceFee',
];

interface PricingTier {
  priceField: TierPriceField;
  profitField: TierProfitField;
  title: string;
  label: string;
  badge: string;
  recurringOnly: boolean;
  addon?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  { priceField: 'packagePrice', profitField: 'profit', title: 'Trial / Single Package Total Price (Rs.)', label: 'Single Package', badge: 'Single Purchase', recurringOnly: false },
  { priceField: 'quarterlyPrice', profitField: 'quarterlyProfit', title: '3 Months Subscription Package', label: '3 Months Subscription', badge: 'Subscription', recurringOnly: true },
  { priceField: 'halfYearPrice', profitField: 'halfYearProfit', title: '6 Months Subscription Package', label: '6 Months Subscription', badge: 'Subscription', recurringOnly: true },
  { priceField: 'annualPrice', profitField: 'annualProfit', title: '12 Months Subscription Package', label: '12 Months Subscription', badge: 'Subscription', recurringOnly: true },
];

// Add-on packages have one price, stored in the same field as the single price
const ADDON_TIER: PricingTier = { priceField: 'packagePrice', profitField: 'profit', title: 'Single Add-on Package Total Price (Rs.)', label: 'Single Add-on Package', badge: 'Single Add-on Purchase', recurringOnly: false, addon: true };

class Package {
  displayName!: string;
  status: string = 'Enabled';
  cID!: number;
  total!: number;
  description!: string;
  image!: any;
  selectedFileName!: string;
  productPrice!: number;
  packageFee!: number;
  serviceFee!: number;
  approximatedPrice!: number;
  packagePrice!: number; // Single / trial price (DB packageFee)
  quarterlyPrice!: number;
  halfYearPrice!: number;
  annualPrice!: number;
  profit: number | null = null; // Single package profit
  quarterlyProfit: number | null = null;
  halfYearProfit: number | null = null;
  annualProfit: number | null = null;
  imageUrl!: string;
  packageItems: PackageItems[] = [];
  packageType: string = 'Recurring';
  useOfPack: 'Main' | 'Add-on' = 'Main';
  // Add-on only: the main package it is linked to (read-only on edit)
  relatedMainPackage: { id: number; displayName: string } | null = null;
  startDate!: Date;
  endDate!: Date;
}

class ProductType {
  typeName!: string;
  shortCode!: string;
  id!: number;
  isValid!: number;
}

class PackageItems {
  id!: number | null;
  productTypeId!: number | null;
  typeName!: string | null;
  qty!: number | null;
  isValid!: number;
}
