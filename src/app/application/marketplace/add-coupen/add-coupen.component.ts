import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import { Router } from '@angular/router';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-add-coupen',
  standalone: true,
  imports: [CommonModule, FormsModule, CalendarModule, DropdownModule],
  templateUrl: './add-coupen.component.html',
  styleUrls: ['./add-coupen.component.css'],
})
export class AddCoupenComponent {
  coupenObj: Coupen = new Coupen();
  today: string = this.getTodayDate();
  checkPrecentageValueMessage: string = '';
  checkfixAmountValueMessage: string = '';
  minDate: Date = new Date();
  priceLimitDisplay: string = '';
  fixDiscountDisplay: string = '';
  categoryOptions = [
    { label: 'Promo', value: 'Promo' },
    { label: 'Voucher', value: 'Voucher' },
    { label: 'Giveaway Voucher', value: 'Giveaway' },
    { label: 'Selling Voucher', value: 'Selling' },
  ];
  applicatedToOptions = [
    { label: 'Package Orders Only', value: 'Package Orders Only' },
    { label: 'Entire Order Value', value: 'Entire Order Value' },
  ];
  readonly MAX_VOUCHER_COUNT = 1000;
  voucherErrors: VoucherErrors = {};
  isSubmitting = false;

  constructor(
    private marketSrv: MarketPlaceService,
    private router: Router,
    private location: Location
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
      },
    }).then((result) => {
      if (result.isConfirmed) {
        // this.router.navigate(['market/action']);
        this.location.back();
      }
    });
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
        // this.router.navigate(['market/action']);
        this.location.back();

      }
    });
  }


  // Voucher, Giveaway Voucher and Selling Voucher share the same form and generation flow.
  get isVoucherLike(): boolean {
    return (
      this.coupenObj.category === 'Voucher' ||
      this.coupenObj.category === 'Giveaway' ||
      this.coupenObj.category === 'Selling'
    );
  }

  /** Giveaway and Selling vouchers are single-use (1 order per voucher). */
  get isGiveaway(): boolean {
    return this.coupenObj.category === 'Giveaway' || this.coupenObj.category === 'Selling';
  }

  onCategoryChange(category: CouponCategory): void {
    this.clearValidationMessages();
    this.voucherErrors = {};
    this.coupenObj.fixDiscount = null!;
    this.fixDiscountDisplay = '';

    if (category === 'Voucher' || category === 'Giveaway' || category === 'Selling') {
      // clear hidden promo fields
      this.coupenObj.code = '';
      this.coupenObj.type = 'Percentage';
      this.coupenObj.percentage = null!;
      this.coupenObj.status = 'Disabled';
      this.coupenObj.applicatedTo = 'Package Orders Only';
      // Giveaway and Selling vouchers are single-use: "Orders Allowed per Voucher" is hidden and fixed to 1
      this.coupenObj.allowCount = category === 'Voucher' ? null! : 1;
    } else {
      this.coupenObj.status = 'Disabled';
      this.coupenObj.applicatedTo = '';
      this.coupenObj.initialCode = '';
      this.coupenObj.generationCount = null!;
      this.coupenObj.allowCount = null!;
    }
  }

  onInitialCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const caret = input.selectionStart;
    const value = input.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4);
    if (input.value !== value) {
      input.value = value;
      if (caret !== null) {
        const pos = Math.min(caret, value.length);
        input.setSelectionRange(pos, pos);
      }
    }
    this.coupenObj.initialCode = value;
    this.voucherErrors.initialCode = '';
  }

  onIntegerInput(event: Event, field: 'generationCount' | 'allowCount'): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').replace(/^0+/, '');
    input.value = value;
    this.coupenObj[field] = value ? parseInt(value, 10) : null!;
    this.voucherErrors[field] = '';
    if (field === 'generationCount' && this.coupenObj.generationCount > this.MAX_VOUCHER_COUNT) {
      this.voucherErrors.generationCount = `Maximum ${this.MAX_VOUCHER_COUNT} vouchers can be generated at once`;
    }
  }

  private validateVoucher(): string[] {
    const e: VoucherErrors = {};
    const c = this.coupenObj;

    if (!c.applicatedTo) e.applicatedTo = 'Applicable To is required';

    if (!c.initialCode) e.initialCode = 'Initial Code is required';
    else if (!/^[A-Za-z0-9]{1,4}$/.test(c.initialCode)) e.initialCode = 'Initial Code must be 1-4 letters or numbers';

    if (c.generationCount === null || c.generationCount === undefined) e.generationCount = 'Voucher Code Generation Count is required';
    else if (!Number.isInteger(c.generationCount) || c.generationCount < 1) e.generationCount = 'Voucher Code Generation Count must be a whole number greater than 0';
    else if (c.generationCount > this.MAX_VOUCHER_COUNT) e.generationCount = `Maximum ${this.MAX_VOUCHER_COUNT} vouchers can be generated at once`;

    if (this.isGiveaway) {
      // fixed to 1, not shown in the form
    } else if (c.allowCount === null || c.allowCount === undefined) e.allowCount = 'Orders Allowed per Voucher is required';
    else if (!Number.isInteger(c.allowCount) || c.allowCount < 1) e.allowCount = 'Orders Allowed per Voucher must be a whole number greater than 0';

    if (c.fixDiscount === null || c.fixDiscount === undefined || isNaN(c.fixDiscount)) e.fixDiscount = 'Discount Amount is required';
    else if (c.fixDiscount <= 0) e.fixDiscount = 'Discount Amount must be greater than 0';

    if (c.checkLimit) {
      if (c.priceLimit === null || c.priceLimit === undefined || isNaN(c.priceLimit)) e.priceLimit = 'Price Limit is required';
      else if (c.priceLimit <= 0) e.priceLimit = 'Price Limit must be greater than 0';
    }

    if (!c.status) e.status = 'Status is required';
    if (!c.startDate) e.startDate = 'Start Date is required';
    if (!c.endDate) e.endDate = 'Expire Date is required';
    else if (c.startDate && this.DateConverter(c.endDate) < this.DateConverter(c.startDate)) {
      e.endDate = 'Expire Date cannot be earlier than Start Date';
    }

    this.voucherErrors = e;
    return Object.values(e).filter((m): m is string => !!m);
  }

  private buildVoucherPayload() {
    const c = this.coupenObj;
    const payload: any = {
      category: c.category, // 'Voucher' | 'Giveaway' | 'Selling'
      applicatedTo: c.applicatedTo,
      initialCode: c.initialCode.toUpperCase(),
      generationCount: Number(c.generationCount),
      allowCount: this.isGiveaway ? 1 : Number(c.allowCount),
      fixDiscount: Number(c.fixDiscount),
      status: c.status,
      checkLimit: !!c.checkLimit,
      startDate: this.formatDateForAPI(this.DateConverter(c.startDate)),
      endDate: this.formatDateForAPI(this.DateConverter(c.endDate)),
    };
    if (c.checkLimit) payload.priceLimit = Number(c.priceLimit);
    return payload;
  }

  private buildPromoPayload() {
    const { initialCode, generationCount, allowCount, applicatedTo, ...promo } = this.coupenObj;
    return { ...promo, code: (promo.code || '').toUpperCase(), category: 'Promo' };
  }

  private submitVoucher(): void {
    if (this.isSubmitting) return;

    const errors = this.validateVoucher();
    if (errors.length > 0) {
      let errorMessage = '<div class="text-left"><p class="mb-2">Please fix the following issues:</p><ul class="list-disc pl-5">';
      errors.forEach((msg) => (errorMessage += `<li>${msg}</li>`));
      errorMessage += '</ul></div>';

      Swal.fire({
        icon: 'error',
        title: 'Missing or Invalid Information',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
          title: 'font-semibold text-lg',
          htmlContainer: 'text-left',
        },
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to generate ${this.coupenObj.generationCount} ${this.voucherNoun(this.coupenObj.generationCount)}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Create it!',
      cancelButtonText: 'No, Cancel',
      customClass: {
        popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
        title: 'font-semibold text-lg',
      },
    }).then((result) => {
      if (!result.isConfirmed) return;

      this.isSubmitting = true;
      this.marketSrv.createCoupen(this.buildVoucherPayload()).subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (!res.status) {
            this.showVoucherError(res.error || 'Failed to create vouchers');
            return;
          }

          const insertedCount = res.result?.insertedCount ?? 0;

          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: `${insertedCount} ${this.voucherNoun(insertedCount)} created successfully!`,
            confirmButtonText: 'OK',
            customClass: {
              popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
              title: 'font-semibold text-lg',
            },
          }).then(() => {
            this.coupenObj = new Coupen();
            this.router.navigate(['market/action/view-coupen']);
          });
        },
        error: (err) => {
          this.isSubmitting = false;
          const message =
            err?.error?.error ||
            (typeof err?.error === 'string' ? err.error : '') ||
            'An unexpected error occurred.';
          const httpStatus = err?.httpStatus ?? (typeof err?.status === 'number' ? err.status : undefined);

          if (httpStatus === 409) {
            this.voucherErrors = { ...this.voucherErrors, initialCode: message };
            return;
          }
          this.showVoucherError(message);
        },
      });
    });
  }

  private voucherNoun(count: number): string {
    const noun = count === 1 ? 'voucher' : 'vouchers';
    if (this.coupenObj.category === 'Selling') return `selling ${noun}`;
    return this.isGiveaway ? `giveaway ${noun}` : noun;
  }

  private showVoucherError(message: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Submission Failed',
      text: message,
      customClass: {
        popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
        title: 'font-semibold text-lg',
      },
    });
  }

  clearValidationMessages(): void {
    this.checkPrecentageValueMessage = '';
    this.checkfixAmountValueMessage = '';
  }

  getTodayDate(): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  checkExpireDate() {
    if (!this.coupenObj.startDate) {
      Swal.fire({
        icon: 'warning',
        title: 'Start Date Required',
        text: 'Please select a Start Date before setting an Expiration Date.',
        confirmButtonText: 'OK',
      }).then(() => {
        this.coupenObj.endDate = '';
      });
    } else {
      if (this.coupenObj.endDate < this.coupenObj.startDate) {
        Swal.fire({
          icon: 'error',
          title: 'Invalid Expire Date',
          text: 'Expire Date cannot be earlier than Start Date!',
          confirmButtonText: 'OK',
        }).then(() => {
          this.coupenObj.endDate = '';
        });
      }
    }
  }

  checkStartDate() {
  if (this.coupenObj.startDate < this.today) {
    Swal.fire({
      icon: 'error',
      title: 'Invalid Start Date',
      text: 'Start Date cannot be a past date!',
      confirmButtonText: 'OK',
    }).then(() => {
      this.coupenObj.startDate = '';
    });
    return;
  }

  // Clear Expire Date silently if it's now earlier than the newly selected Start Date
  if (
    this.coupenObj.endDate &&
    this.DateConverter(this.coupenObj.endDate) < this.DateConverter(this.coupenObj.startDate)
  ) {
    this.coupenObj.endDate = '';
  }
}

  onSubmit() {
    this.clearValidationMessages();


    if (this.isVoucherLike) {
      this.submitVoucher();
      return;
    }

    const missingFields: string[] = [];

    if (!this.coupenObj.code) missingFields.push('Code is Required');
    if (!this.coupenObj.startDate) missingFields.push('Start Date is Required');
    if (!this.coupenObj.endDate) missingFields.push('Expire Date is Required');
    if (!this.coupenObj.type) missingFields.push('Type is Required');


      if (this.coupenObj.type === 'Percentage') {
        if (this.coupenObj.percentage === null || isNaN(this.coupenObj.percentage)) {
          missingFields.push('Discount Percentage is Required');
          this.checkPrecentageValueMessage = 'Discount Percentage is required';
        } else if (this.coupenObj.percentage < 1 || this.coupenObj.percentage > 99) {
          missingFields.push('Discount Percentage must be between 1 and 99');
          this.checkPrecentageValueMessage = 'Enter a value between 1 and 99';
        }
      } else if (this.coupenObj.type === 'Fixed Amount') {
          if (this.coupenObj.fixDiscount === null || isNaN(this.coupenObj.fixDiscount)) {
            missingFields.push('Discount Amount is Required');
            this.checkfixAmountValueMessage = 'Discount Amount is required';
          }
      }

    
    
    if (this.coupenObj.checkLimit && !this.coupenObj.priceLimit) {
      if(this.coupenObj.priceLimit === 0) missingFields.push('Price limit must be greater than 0');
      else missingFields.push('Price Limit is Required');
    }

    if (missingFields.length > 0) {
      let errorMessage = '<div class="text-left"><p class="mb-2">Please fix the following issues:</p><ul class="list-disc pl-5">';
      missingFields.forEach((field) => {
        errorMessage += `<li>${field}</li>`;
      });
      errorMessage += '</ul></div>';

      Swal.fire({
        icon: 'error',
        title: 'Missing or Invalid Information',
        html: errorMessage,
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
          title: 'font-semibold text-lg',
          htmlContainer: 'text-left',
        },
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to create this coupon?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Create it!',
      cancelButtonText: 'No, Cancel',
      customClass: {
        popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
        title: 'font-semibold text-lg',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.coupenObj.startDate = this.formatDateForAPI(this.DateConverter(this.coupenObj.startDate));
        this.coupenObj.endDate = this.formatDateForAPI(this.DateConverter(this.coupenObj.endDate));
        this.marketSrv.createCoupen(this.buildPromoPayload()).subscribe({
          next: (res) => {
            if (res.status) {
              Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'The coupon was created successfully!',
                timer: 2000,
                showConfirmButton: false,
                customClass: {
                  popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                  title: 'font-semibold text-lg',
                },
              }).then(() => {
                this.coupenObj = new Coupen();
                this.router.navigate(['market/action/view-coupen']);
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Submission Failed',
                text: res.error || 'Failed to create coupon',
                customClass: {
                  popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                  title: 'font-semibold text-lg',
                },
              });
            }
          },
          error: (err) => {
            let errorMessage = 'An unexpected error occurred.';

            if (err.error && err.error.error) {
              errorMessage = err.error.error;
            } else if (err.status === 400) {
              errorMessage = 'Invalid data. Please check your inputs.';
            } else if (err.status === 401) {
              errorMessage = 'Unauthorized. Please log in again.';
            } else if (err.status === 409) {
              errorMessage = 'A coupon with this code already exists.';
            } else if (err.status === 500) {
              errorMessage = 'Server error. Please try again later.';
            }else{
              errorMessage = `${err.error}`;
            }

            this.checkPrecentageValueMessage = '';
            this.checkfixAmountValueMessage = '';

            Swal.fire({
              icon: 'error',
              title: 'Submission Failed',
              text: errorMessage,
              customClass: {
                popup: 'bg-tileLight dark:bg-tileBlack text-black dark:text-white',
                title: 'font-semibold text-lg',
              },
            });
          }
        });
      }
    });
  }


  validateDecimalInput(event: Event, field: 'priceLimit' | 'fixDiscount' | 'percentage') {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    const regex = field === 'percentage' ? /^\d+$/ : /^\d+(\.\d{0,2})?$/;

    if (value === '') {
      this.coupenObj[field] = null!;
      return;
    }

    if (!regex.test(value)) {
      while (value.length > 0 && !regex.test(value)) {
        value = value.slice(0, -1);
      }
      input.value = value;
    }

    if (field === 'percentage' && value !== '') {
      if (value.length > 2) {
        value = value.slice(0, 2);
        input.value = value;
      }
    }

    this.coupenObj[field] = value ? parseFloat(value) : null!;
  }


  checkPrecentageValue(num: number) {
    if (num === null || isNaN(num)) {
      this.checkPrecentageValueMessage = 'Percentage value is required';
      return;
    }

    if (num < 1 || num > 99) {
      this.checkPrecentageValueMessage = 'Enter a value between 1 and 99';
    } else {
      this.checkPrecentageValueMessage = '';
    }
  }

  checkFixAmountValue(num: number) {
    if (num === null || isNaN(num)) {
      this.checkfixAmountValueMessage = 'Fix amount value is required';
      return;
    }

    if (num < 0) {
      this.coupenObj.fixDiscount = 0;
      this.checkfixAmountValueMessage = 'Cannot be negative number';
    } else {
      this.checkfixAmountValueMessage = '';
    }
  }

  preventNegative(e: KeyboardEvent) {
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Home', 'End'];

  if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
    if (e.ctrlKey && e.key === 'v') {
      setTimeout(() => {
        if (this.coupenObj.percentage < 0) {
          this.coupenObj.percentage = 0;
        }
      }, 0);
    }
    return;
  }

  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault();
  }

  // Block '0' as the very first character typed
  const input = e.target as HTMLInputElement;
  if (e.key === '0' && input.value.length === 0) {
    e.preventDefault();
  }
}

  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const caret = input.selectionStart;
    const removed = input.value.length - input.value.trimStart().length;
    const value = input.value.trimStart().toUpperCase();

    if (input.value !== value) {
      input.value = value;
      if (caret !== null) {
        const pos = Math.max(0, caret - removed);
        input.setSelectionRange(pos, pos);
      }
    }
    this.coupenObj.code = value;
  }

  DateConverter(date: any): Date {
    if (!date) {
      return new Date();
    }

    // Handle if date is already a Date object
    if (date instanceof Date) {
      return date;
    }

    // Convert string to Date
    return new Date(date);
  }

  private formatDateForAPI(date: Date | null): string {
    if (!date) return '';

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`; 
  }

  blockLeadingZero(e: KeyboardEvent) {
  const input = e.target as HTMLInputElement;

  // Block '0' as the very first character typed
  if (e.key === '0' && input.value.length === 0) {
    e.preventDefault();
  }
}

onPriceLimitInput(event: Event): void {
  const input = event.target as HTMLInputElement;
  const original = input.value;
  const caret = input.selectionStart ?? original.length;

  // count digits/dots before the caret so we can restore its position
  const sigBeforeCaret = original.slice(0, caret).replace(/[^0-9.]/g, '').length;

  // keep digits and a single dot only
  let raw = original.replace(/[^0-9.]/g, '');
  const firstDot = raw.indexOf('.');
  if (firstDot !== -1) {
    raw = raw.slice(0, firstDot + 1) + raw.slice(firstDot + 1).replace(/\./g, '');
  }

  let [intPart, decPart] = raw.split('.');
  intPart = intPart.replace(/^0+(?=\d)/, ''); // no leading zeros like 007
  if (intPart === '' && decPart !== undefined) intPart = '0';
  if (decPart !== undefined) decPart = decPart.slice(0, 2); // max 2 decimals

  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formatted = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;

  // set display + numeric value
  input.value = formatted;
  this.priceLimitDisplay = formatted;

  const numeric = formatted.replace(/,/g, '');
  this.coupenObj.priceLimit = numeric !== '' && numeric !== '.' ? parseFloat(numeric) : null!;

  // restore caret after the same number of digits/dots
  let sigSeen = 0;
  let newCaret = formatted.length;
  if (sigBeforeCaret === 0) {
    newCaret = 0;
  } else {
    for (let i = 0; i < formatted.length; i++) {
      if (formatted[i] !== ',') sigSeen++;
      if (sigSeen >= sigBeforeCaret) {
        newCaret = i + 1;
        break;
      }
    }
  }
  input.setSelectionRange(newCaret, newCaret);
}

private formatAmountInput(input: HTMLInputElement): { formatted: string; numeric: number | null } {
  const original = input.value;
  const caret = input.selectionStart ?? original.length;
  const sigBeforeCaret = original.slice(0, caret).replace(/[^0-9.]/g, '').length;

  let raw = original.replace(/[^0-9.]/g, '');
  const firstDot = raw.indexOf('.');
  if (firstDot !== -1) {
    raw = raw.slice(0, firstDot + 1) + raw.slice(firstDot + 1).replace(/\./g, '');
  }

  let [intPart, decPart] = raw.split('.');
  intPart = intPart.replace(/^0+(?=\d)/, '');
  if (intPart === '' && decPart !== undefined) intPart = '0';
  if (decPart !== undefined) decPart = decPart.slice(0, 2);

  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formatted = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;

  input.value = formatted;

  let sigSeen = 0;
  let newCaret = formatted.length;
  if (sigBeforeCaret === 0) {
    newCaret = 0;
  } else {
    for (let i = 0; i < formatted.length; i++) {
      if (formatted[i] !== ',') sigSeen++;
      if (sigSeen >= sigBeforeCaret) {
        newCaret = i + 1;
        break;
      }
    }
  }
  input.setSelectionRange(newCaret, newCaret);

  const numeric = formatted.replace(/,/g, '');
  return {
    formatted,
    numeric: numeric !== '' && numeric !== '.' ? parseFloat(numeric) : null,
  };
}

onFixDiscountInput(event: Event): void {
  const { formatted, numeric } = this.formatAmountInput(event.target as HTMLInputElement);
  this.fixDiscountDisplay = formatted;
  this.coupenObj.fixDiscount = numeric!;
}
}

interface VoucherErrors {
  applicatedTo?: string;
  initialCode?: string;
  generationCount?: string;
  allowCount?: string;
  fixDiscount?: string;
  priceLimit?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

type CouponCategory = 'Promo' | 'Voucher' | 'Giveaway' | 'Selling';

class Coupen {
  category: CouponCategory = 'Promo';
  applicatedTo: string = 'Package Orders Only';
  initialCode!: string;
  generationCount!: number;
  allowCount!: number;
  code!: string;
  type: string = 'Percentage';
  percentage!: number;
  status: string = 'Disabled';
  startDate!: string;
  endDate!: string;
  checkLimit: boolean = false;
  priceLimit!: number;
  fixDiscount!: number;
}