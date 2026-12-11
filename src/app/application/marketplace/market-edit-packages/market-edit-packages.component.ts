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

  packageTypeOptions = [
    { label: 'One Time Package', value: 'One Time' },
    { label: 'Recurring Package', value: 'Recurring' },
  ];

  constructor(
    private marketSrv: MarketPlaceService,
    private route: ActivatedRoute,
    private router: Router,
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
        this.router.navigate(['market/action/view-packages-list']);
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
              this.packageObj.startDate = packageDetails.startDate
                ? new Date(packageDetails.startDate)
                : (null as any);
              this.packageObj.endDate = packageDetails.endDate
                ? new Date(packageDetails.endDate)
                : (null as any);
              this.selectedImage = this.packageObj.imageUrl;

              this.packageObj.packageItems.sort((a, b) => {
                const nameA = a.typeName?.toLowerCase() || '';
                const nameB = b.typeName?.toLowerCase() || '';
                return nameA.localeCompare(nameB);
              });

              this.mergeIsValidWithPackageItems();

              this.calculateApproximatedPrice();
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

  preventNegative(event: any): void {
    const value = parseFloat(event.target.value);
    if (value < 0) {
      event.target.value = 0;
      event.target.dispatchEvent(new Event('input'));
    }
  }

  async onSubmit() {
    this.isLoading = true;
    if (
      !this.packageObj.displayName ||
      !this.packageObj.description ||
      this.isEmptyValue(this.packageObj.packagePrice) ||
      !(Number(this.packageObj.packagePrice) > 0) ||
      !this.packageObj.productPrice ||
      this.isEmptyValue(this.packageObj.packageFee) ||
      this.isEmptyValue(this.packageObj.serviceFee) ||
      !this.selectedImage ||
      !this.packageObj.packageType ||
      !this.packageObj.startDate ||
      (this.packageObj.packageType === 'One Time' && !this.packageObj.endDate)
    ) {
      let errorMessage = '';

      if (!this.packageObj.displayName)
        errorMessage += 'Display Package Name is required.<br>';
      if (!this.packageObj.description)
        errorMessage += 'Description is required.<br>';
      if (this.isEmptyValue(this.packageObj.packagePrice))
        errorMessage += 'Package Price is required.<br>';
      else if (!(Number(this.packageObj.packagePrice) > 0))
        errorMessage += 'Package Price must be greater than 0.<br>';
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

    const payload: any = {
      ...this.packageObj,
      startDate: this.toDateString(this.packageObj.startDate),
      endDate: this.toDateString(this.packageObj.endDate),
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
        this.packageObj = new Package();
        this.router.navigate(['market/action/view-packages-list']);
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

    // Profit = Package Price - (Price of Products + Packaging Fee + Service Fee)
    // Only calculated once all four price fields have been entered.
    const allEntered = [
      this.packageObj.packagePrice,
      this.packageObj.productPrice,
      this.packageObj.packageFee,
      this.packageObj.serviceFee,
    ].every((v) => !this.isEmptyValue(v));
    if (allEntered) {
      const packagePrice = Number(this.packageObj.packagePrice) || 0.0;
      this.packageObj.profit = Math.round(
        (packagePrice - (productPrice + packageFee + serviceFee)) * 100,
      ) / 100;
    } else {
      this.packageObj.profit = null;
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

    // Update the model if needed
    if (input.name === 'packagePrice') {
      this.packageObj.packagePrice = value ? parseFloat(value) : (null as any);
    } else if (input.name === 'productPrice') {
      this.packageObj.productPrice = value ? parseFloat(value) : 0;
    } else if (input.name === 'serviceFee') {
      this.packageObj.serviceFee = value ? parseFloat(value) : (null as any);
    } else if (input.name === 'packageFee') {
      this.packageObj.packageFee = value ? parseFloat(value) : (null as any);
    }

    this.calculateApproximatedPrice();
  }

  onPackageTypeChange(): void {
    if (this.packageObj.packageType === 'Recurring') {
      this.packageObj.endDate = null as any;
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
  packagePrice!: number;
  profit: number | null = null;
  imageUrl!: string;
  packageItems: PackageItems[] = [];
  packageType: string = '';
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
