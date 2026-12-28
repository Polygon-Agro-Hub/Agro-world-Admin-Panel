import { Component, OnInit } from '@angular/core';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import { FormsModule } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';

@Component({
  selector: 'app-add-package',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    LoadingSpinnerComponent,
    DropdownModule,
    CalendarModule,
  ],
  templateUrl: './add-package.component.html',
  styleUrls: ['./add-package.component.css'],
})
export class AddPackageComponent implements OnInit {
  packageObj: Package = new Package();
  productTypeObj: ProductType[] = [];

  selectedImage: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;
  selectedFileName!: string;
  isLoading: boolean = false;

  // Form state tracking properties
  fieldTouched = {
    displayName: false,
    description: false,
    packagePrice: false,
    productPrice: false,
    packageFee: false,
    serviceFee: false,
    image: false,
    quantities: false,
    packageType: false,
    useOfPack: false,
    mainPackageId: false,
    startDate: false,
    endDate: false,
  };

  submitAttempted = false;

  packageTypeOptions = [
    { label: 'One Time Package', value: 'One Time' },
    { label: 'Recurring Package', value: 'Recurring' },
  ];

  useOfPackOptions = [
    { label: 'Main Package', value: 'Main' },
    { label: 'Add-on Package', value: 'Add-on' },
  ];

  // Main + Recurring + Enabled + valid packages (for add-ons)
  relatedMainPackages: { id: number; displayName: string }[] = [];
  isLoadingMainPackages = false;

  priceDisplay: Record<PriceField, string> = {
    packagePrice: '',
    quarterlyPrice: '',
    halfYearPrice: '',
    annualPrice: '',
    productPrice: '',
    packageFee: '',
    serviceFee: '',
  };

  // Dates before today cannot be picked (midnight, so today itself stays selectable)
  today: Date = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  tierTouched: Partial<Record<TierPriceField, boolean>> = {};

  // Total Price must be > 0 and not less than Price of Products.
  // Returns '' when valid or not entered yet (the "required" check is separate).
  tierPriceError(tier: PricingTier): string {
    if (this.priceDisplay[tier.priceField] === '') return '';
    const price = Number(this.packageObj[tier.priceField]);
    if (!(price > 0)) return 'must be greater than 0';
    const productPrice = Number(this.packageObj.productPrice);
    if (this.priceDisplay.productPrice !== '' && productPrice > 0 && price < productPrice) {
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
    private router: Router,
    private location: Location,
  ) { }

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
        confirmButton:
          'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
        cancelButton:
          'bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-black dark:text-white',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        // this.router.navigate(['/market/action']);
        this.location.back();
      }
    });
  }

  ngOnInit(): void {
    this.getProductTypes();
  }

  get isAddon(): boolean {
    return this.packageObj.useOfPack === 'Add-on';
  }

  get shouldShowMainPackageError(): boolean {
    return (
      this.isAddon &&
      (this.fieldTouched.mainPackageId || this.submitAttempted) &&
      !this.packageObj.mainPackageId
    );
  }

  onUseOfPackChange(): void {
    this.fieldTouched.useOfPack = true;
    if (this.isAddon) {
      // Add-on packages are always Recurring
      this.packageObj.packageType = 'Recurring';
      this.onPackageTypeChange();
      // Add-ons have a single price only: clear the 3/6/12 month prices
      for (const tier of PRICING_TIERS.filter((t) => t.recurringOnly)) {
        this.priceDisplay[tier.priceField] = '';
        this.packageObj[tier.priceField] = null as any;
        this.tierTouched[tier.priceField] = false;
      }
      this.calculateApproximatedPrice();
      if (!this.relatedMainPackages.length) this.loadRelatedMainPackages();
    } else {
      this.packageObj.mainPackageId = null;
      this.fieldTouched.mainPackageId = false;
    }
  }

  private loadRelatedMainPackages(): void {
    this.isLoadingMainPackages = true;
    this.marketSrv.getRelatedMainPackages().subscribe({
      next: (res) => {
        this.relatedMainPackages = res?.data || [];
        this.isLoadingMainPackages = false;
      },
      error: () => {
        this.relatedMainPackages = [];
        this.isLoadingMainPackages = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load main packages. Please try again.',
          customClass: {
            popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
            title: 'font-semibold',
          },
        });
      },
    });
  }

  formatPrice(value: number): string {
    return (value || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  onPriceInput(
    event: Event,
    field: PriceField,
  ) {
    const input = event.target as HTMLInputElement;
    let clean = input.value.replace(/[^0-9.]/g, '');
    const [intPart, ...rest] = clean.split('.');
    clean = rest.length ? `${intPart}.${rest.join('').slice(0, 2)}` : intPart;

    input.value = clean;
    this.priceDisplay[field] = clean;
    this.packageObj[field] = clean ? parseFloat(clean) || 0 : 0;
    this.calculateApproximatedPrice();
  }

  onPriceFocus(field: PriceField) {
    this.priceDisplay[field] = this.priceDisplay[field]
      ? String(this.packageObj[field])
      : '';
  }

  onPriceBlur(field: PriceField) {
    this.priceDisplay[field] = this.priceDisplay[field]
      ? this.formatPrice(this.packageObj[field])
      : '';
    this.calculateApproximatedPrice();
  }

  // Field touch tracking methods
  onDisplayNameBlur(): void {
    this.fieldTouched.displayName = true;
  }

  onDescriptionBlur(): void {
    this.fieldTouched.description = true;
  }

  onPackagePriceBlur(): void {
    this.fieldTouched.packagePrice = true;
  }

  onProductPriceBlur(): void {
    this.fieldTouched.productPrice = true;
  }

  onPackageFeeBlur(): void {
    this.fieldTouched.packageFee = true;
  }

  onServiceFeeBlur(): void {
    this.fieldTouched.serviceFee = true;
  }

  onQuantityBlur(): void {
    this.fieldTouched.quantities = true;
  }

  // Validation getter methods
  get shouldShowDisplayNameError(): boolean {
    return (
      (this.fieldTouched.displayName || this.submitAttempted) &&
      !this.packageObj.displayName?.trim()
    );
  }

  get shouldShowDescriptionError(): boolean {
    return (
      (this.fieldTouched.description || this.submitAttempted) &&
      !this.packageObj.description?.trim()
    );
  }

  get shouldShowProductPriceError(): boolean {
    return (
      (this.fieldTouched.productPrice || this.submitAttempted) &&
      (!this.packageObj.productPrice || this.packageObj.productPrice <= 0)
    );
  }

  get shouldShowPackageFeeError(): boolean {
    return (
      (this.fieldTouched.packageFee || this.submitAttempted) &&
      this.packageObj.packageFee < 0
    );
  }

  get shouldShowServiceFeeError(): boolean {
    return (
      (this.fieldTouched.serviceFee || this.submitAttempted) &&
      this.packageObj.serviceFee < 0
    );
  }

  get shouldShowImageError(): boolean {
    return (
      (this.fieldTouched.image || this.submitAttempted) && !this.selectedImage
    );
  }

  get shouldShowQuantityError(): boolean {
    return (
      (this.fieldTouched.quantities || this.submitAttempted) &&
      this.validProductTypes.length > 0 &&
      !this.validProductTypes.some(
        (pt) => (this.packageObj.quantities[pt.id] || 0) > 0,
      )
    );
  }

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

  onDescriptionChange(event: any): void {
    let value = event.target.value;
    value = value.replace(/^\s+/, '');
    if (value.length > 0) {
      value = value.charAt(0).toUpperCase() + value.slice(1);
    }
    this.packageObj.description = value;
    event.target.value = value;
  }

  preventNegative(event: any): void {
    const value = parseFloat(event.target.value);
    if (value < 0) {
      event.target.value = 0;
      // Update the model value based on the input field
      const inputName = event.target.name;
      if (inputName === 'productPrice') {
        this.packageObj.productPrice = 0;
      } else if (inputName === 'serviceFee') {
        this.packageObj.serviceFee = 0;
      } else if (inputName === 'packageFee') {
        this.packageObj.packageFee = 0;
      }
      this.calculateApproximatedPrice();
    }
  }

  getProductTypes() {
    this.marketSrv.fetchProductTypes().subscribe((res) => {
      this.productTypeObj = res.data;

      // Initialize quantities with 0 for each product type
      for (let item of this.productTypeObj) {
        this.packageObj.quantities[item.id] = 0;
      }

    });
  }

  // Fixed method - removed the problematic null check that was resetting values
  onInputChange(id: number, event: Event) {
    const target = event.target as HTMLInputElement;
    // Convert to number, default to 0 if invalid
    const numValue = Number(target.value) || 0;
    this.packageObj.quantities[id] = numValue;
  }

  async onSubmit() {
    this.submitAttempted = true;

    // Mark all fields as touched
    Object.keys(this.fieldTouched).forEach((key) => {
      this.fieldTouched[key as keyof typeof this.fieldTouched] = true;
    });

    // Validation with specific error messages
    let errorMessages: string[] = [];

    // Required field validations, in popup order:
    // name, image, description, (type) start/end date, costs, tier prices, quantities

    if (!this.packageObj.displayName?.trim()) {
      errorMessages.push('Display Package Name is required');
    }
    if (!this.selectedImage) {
      errorMessages.push('Package Image is required');
    }
    if (!this.packageObj.description?.trim()) {
      errorMessages.push('Description is required');
    }

    if (!this.packageObj.useOfPack) {
      errorMessages.push('Use of the Package is required');
    }
    if (this.isAddon && !this.packageObj.mainPackageId) {
      errorMessages.push('Related Main Package is required');
    }
    if (!this.packageObj.packageType) {
      errorMessages.push('Package Type is required');
    }
    if (this.packageObj.packageType && !this.packageObj.startDate) {
      errorMessages.push('Start Date is required');
    }
    if (
      this.packageObj.packageType === 'One Time' &&
      !this.packageObj.endDate
    ) {
      errorMessages.push('End Date is required');
    }
    if (
      this.packageObj.packageType === 'One Time' &&
      this.packageObj.startDate &&
      this.packageObj.endDate &&
      this.packageObj.endDate < this.packageObj.startDate
    ) {
      errorMessages.push('End Date cannot be before Start Date');
    }

    // Shared costs
    if (this.priceDisplay.productPrice === '') {
      errorMessages.push('Price of Products is required');
    } else if (!this.packageObj.productPrice || this.packageObj.productPrice <= 0) {
      errorMessages.push('Price of Products must be greater than 0');
    }
    if (this.priceDisplay.packageFee === '') {
      errorMessages.push('Packaging Fee is required');
    }
    if (this.priceDisplay.serviceFee === '') {
      errorMessages.push('Service Fee is required');
    }

    // Total prices: Single, then 3/6/12 months for Recurring packages
    for (const tier of this.visibleTiers) {
      if (this.priceDisplay[tier.priceField] === '') {
        errorMessages.push(`${tier.label} Total Price is required`);
      } else if (this.tierPriceError(tier)) {
        errorMessages.push(`${tier.label} Total Price ${this.tierPriceError(tier)}`);
      }
    }

    if (
      !this.validProductTypes ||
      this.validProductTypes.length === 0 ||
      !this.validProductTypes.some(
        (pt) => (this.packageObj.quantities[pt.id] || 0) > 0,
      )
    ) {
      errorMessages.push(
        'At least one product type with quantity greater than 0 is required',
      );
    }

    if (errorMessages.length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        html: errorMessages.join('<br>'),
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
          title: 'font-semibold',
          confirmButton:
            'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
        },
      });
      return;
    }

    this.isLoading = true;

    try {
      // Check if display name exists
      const nameCheck = await this.marketSrv
        .checkPackageDisplayName(this.packageObj.displayName)
        .toPromise();

      if (nameCheck.exists) {
        Swal.fire({
          icon: 'error',
          title: 'Package Name Exists',
          text: 'A package with this display name already exists. Please choose a different name.',
          confirmButtonText: 'OK',
          customClass: {
            popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
            title: 'font-semibold',
            confirmButton:
              'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
          },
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
        mainPackageId: this.isAddon ? this.packageObj.mainPackageId : null,
      };

      // Proceed with package creation
      this.marketSrv
        .createPackage(payload, this.selectedImage)
        .subscribe(
          (res) => {
            this.isLoading = true;
            if (res.status) {
              Swal.fire({
                icon: 'success',
                title: 'Package Created',
                text: 'The package was created successfully!',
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
                title: 'Package Not Created',
                text: 'The package could not be created. Please try again.',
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
          },
          (error) => {
            this.isLoading = false;
            Swal.fire({
              icon: 'error',
              title: 'An Error Occurred',
              text: 'There was an error while creating the package. Please try again later.',
              confirmButtonText: 'OK',
              customClass: {
                popup:
                  'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                title: 'font-semibold',
                confirmButton:
                  'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
              },
            });
          },
        );
    } catch (error) {
      this.isLoading = false;
      Swal.fire({
        icon: 'error',
        title: 'An Error Occurred',
        text: 'There was an error checking the package name. Please try again later.',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
          title: 'font-semibold',
          confirmButton:
            'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
        },
      });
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
        confirmButton:
          'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
        cancelButton:
          'bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 text-black dark:text-white',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.packageObj = new Package();
        // this.router.navigate(['/market/action']);
        this.location.back();
      }
    });
  }

  onFileSelected(event: any): void {
    this.fieldTouched.image = true; // Mark image as touched when file is selected

    const file: File = event.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'File size should not exceed 5MB',
          customClass: {
            popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
            title: 'font-semibold',
            confirmButton:
              'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
          },
        });
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Only JPEG, JPG and PNG files are allowed',
          customClass: {
            popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
            title: 'font-semibold',
            confirmButton:
              'bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700',
          },
        });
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
    const costsEntered = (['productPrice', 'packageFee', 'serviceFee'] as PriceField[])
      .every((f) => this.priceDisplay[f] !== '');
    const totalCost = productPrice + packageFee + serviceFee;
    for (const tier of PRICING_TIERS) {
      if (costsEntered && this.priceDisplay[tier.priceField] !== '') {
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
    // Allow only digits (0-9)
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  allowDecimalNumbers(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const charCode = event.which ? event.which : event.keyCode;

    // Allow numbers 0-9
    if (charCode >= 48 && charCode <= 57) {
      // Check if we're adding to the decimal part and if it already has 2 digits
      if (value.includes('.') && value.split('.')[1].length >= 2) {
        event.preventDefault();
        return false;
      }
      return true;
    }

    // Allow decimal point only if not already present and not at the start
    if (charCode === 46) {
      if (value.indexOf('.') !== -1 || value.length === 0) {
        event.preventDefault();
        return false;
      }
      return true;
    }

    // Allow backspace, tab, enter, arrows
    if ([8, 9, 13, 37, 39].includes(charCode)) {
      return true;
    }

    // Prevent all other key presses
    event.preventDefault();
    return false;
  }

  validateDecimalInput(
    event: Event,
    fieldName: PriceField,
  ) {
    const target = event.target as HTMLInputElement;
    const value = target.value;

    if (value === '') {
      // If empty, set to 0
      this.packageObj[fieldName] = 0;
      target.value = '0';
      this.calculateApproximatedPrice();
      return;
    }

    // Check for valid number format with up to 2 decimal places
    if (!/^\d*\.?\d{0,2}$/.test(value)) {
      // If invalid, reset to previous valid value or 0
      target.value = this.packageObj[fieldName]?.toFixed(2) || '0.00';
      this.packageObj[fieldName] = parseFloat(target.value) || 0;
      this.calculateApproximatedPrice();
      return;
    }

    // Round to 2 decimal places if needed
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      const roundedValue = Math.round(numValue * 100) / 100;
      if (roundedValue !== numValue) {
        target.value = roundedValue.toFixed(2);
        this.packageObj[fieldName] = roundedValue;
        this.calculateApproximatedPrice();
      }
    }
  }

  onPackageTypeBlur(): void {
    this.fieldTouched.packageType = true;
  }

  onStartDateBlur(): void {
    this.fieldTouched.startDate = true;
  }

  onEndDateBlur(): void {
    this.fieldTouched.endDate = true;
  }

  onPackageTypeChange(): void {
    this.fieldTouched.packageType = true;
    if (this.packageObj.packageType === 'Recurring') {
      this.packageObj.endDate = null as any;
    } else {
      // Subscription tiers are hidden for One Time packages: clear them
      for (const tier of PRICING_TIERS.filter((t) => t.recurringOnly)) {
        this.priceDisplay[tier.priceField] = '';
        this.packageObj[tier.priceField] = null as any;
      }
      this.calculateApproximatedPrice();
    }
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

  get shouldShowPackageTypeError(): boolean {
    return (
      (this.fieldTouched.packageType || this.submitAttempted) &&
      !this.packageObj.packageType
    );
  }

  get shouldShowStartDateError(): boolean {
    return (
      (this.fieldTouched.startDate || this.submitAttempted) &&
      !!this.packageObj.packageType &&
      !this.packageObj.startDate
    );
  }

  get shouldShowEndDateError(): boolean {
    return (
      (this.fieldTouched.endDate || this.submitAttempted) &&
      this.packageObj.packageType === 'One Time' &&
      !this.packageObj.endDate
    );
  }

  get validProductTypes(): ProductType[] {
    return this.productTypeObj.filter((item) => Number(item.isValid) !== 0);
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
  quantities: { [id: number]: number } = {};
  packageType: string = 'Recurring'; // 'One Time' | 'Recurring' (Recurring by default)
  useOfPack: 'Main' | 'Add-on' = 'Main';
  mainPackageId: number | null = null; // related main package (Add-on only)
  startDate!: Date;
  endDate!: Date;
}

class ProductType {
  typeName!: string;
  shortCode!: string;
  id!: number;
  isValid!: number;
}
