import { CommonModule, Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  SafeResourceUrl,
  SafeUrl,
  DomSanitizer,
} from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { FinanceService } from '../../../../services/finance/finance.service';
import { TokenService } from '../../../../services/token/services/token.service';
import { PermissionService } from '../../../../services/roles-permission/permission.service';

@Component({
  selector: 'app-view-transaction-document',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent, FormsModule],
  templateUrl: './view-transaction-document.component.html',
  styleUrl: './view-transaction-document.component.css',
})
export class ViewTransactionDocumentComponent implements OnInit, OnDestroy {
  isLoading = false;
  shopId: number = 0;

  transactionDocument!: TransactionDocument;

  isModalOpen = false;
  modalImage: string | SafeUrl = '';
  modalTitle = '';
  sanitizedUrl: SafeResourceUrl = '';
  scale = 1;
  translateX = 0;
  translateY = 0;
  isPanning = false;
  startX = 0;
  startY = 0;

  isRejectPopUp: boolean = false;
  isApprovePopUp: boolean = false;
  receivedAmountInput: string = '';
  paymentSlipUrl = '';
  text: string = '';
  textAreaTouched: boolean = false;

  isPDF = false;
  private objectUrl: string | null = null;

  // NEW: Actual Amount Received
  actualAmountDisplay = '';
  actualAmount: number | null = null;

  constructor(
    private location: Location,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    private router: Router,
    private financeService: FinanceService,
    public tokenService: TokenService,
    public permissionService: PermissionService,
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.shopId = parseInt(id, 10);
    }
  }

  ngOnInit(): void {
    if (this.shopId) {
      this.loadShopDocuments();
    } else {
      console.warn('No shop ID provided');
      this.back();
    }
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  // NEW: adds comma separators while typing
  onActualAmountInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const caret = input.selectionStart ?? input.value.length;
    let charsBeforeCaret = input.value
      .slice(0, caret)
      .replace(/[^\d.]/g, '').length;

    const [intPart, ...decimals] = input.value.replace(/[^\d.]/g, '').split('.');
    let formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (decimals.length) {
      formatted += '.' + decimals.join('').slice(0, 2);
    }

    input.value = formatted;
    this.actualAmountDisplay = formatted;

    const value = parseFloat(formatted.replace(/,/g, ''));
    this.actualAmount = isNaN(value) ? null : value;

    let position = 0;
    while (position < formatted.length && charsBeforeCaret > 0) {
      if (formatted[position] !== ',') charsBeforeCaret--;
      position++;
    }
    input.setSelectionRange(position, position);
  }

  loadShopDocuments(): void {
    this.isLoading = true;
    this.financeService.viewTransactionDocument(this.shopId).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          const data = Array.isArray(response.data)
            ? response.data[0]
            : response.data;
          this.transactionDocument = data;
          this.paymentSlipUrl = data.paySlip;
          this.loadCurrentImage();
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading transaction document:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to load transaction document',
          icon: 'error',
          confirmButtonColor: '#C40D0D',
        });
      },
    });
  }

  back(): void {
    this.location.back();
  }

  loadCurrentImage(): void {
    this.modalTitle = 'Payment Slip';
    this.isPDF = this.checkIfPDF(this.paymentSlipUrl);

    if (this.isPDF) {
      this.modalImage = this.paymentSlipUrl;
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        this.paymentSlipUrl,
      );
      return;
    }

    if (this.checkIfHeic(this.paymentSlipUrl)) {
      this.convertHeicToJpeg(this.paymentSlipUrl);
      return;
    }

    this.modalImage = this.paymentSlipUrl;
  }

  private async convertHeicToJpeg(url: string): Promise<void> {
    this.isLoading = true;
    try {
      // 'no-store' avoids a cached non-CORS response (e.g. from an earlier <img> load)
      const response = await fetch(url, { mode: 'cors', cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }
      const heicBlob = await response.blob();

      const { default: heic2any } = await import('heic2any');
      const result = await heic2any({
        blob: heicBlob,
        toType: 'image/jpeg',
        quality: 0.9,
      });
      const jpegBlob = Array.isArray(result) ? result[0] : result;

      this.revokeObjectUrl();
      this.objectUrl = URL.createObjectURL(jpegBlob);
      this.modalImage = this.sanitizer.bypassSecurityTrustUrl(this.objectUrl);
    } catch (error) {
      console.error('Error converting HEIC image:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to load payment slip image',
        icon: 'error',
        confirmButtonColor: '#C40D0D',
      });
    } finally {
      this.isLoading = false;
    }
  }

  checkIfPDF(url: string): boolean {
    return this.getExtension(url) === 'pdf';
  }

  checkIfHeic(url: string): boolean {
    const ext = this.getExtension(url);
    return ext === 'heic' || ext === 'heif';
  }

  private getExtension(url: string): string {
    const path = url.split('?')[0].split('#')[0];
    return path.split('.').pop()?.toLowerCase() ?? '';
  }

  resetImageTransform(): void {
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;
    this.isPanning = false;
  }

  zoomIn(): void {
    if (this.scale < 3) {
      this.scale += 0.25;
    }
  }

  zoomOut(): void {
    if (this.scale > 1) {
      this.scale -= 0.25;
      if (this.scale === 1) {
        this.translateX = 0;
        this.translateY = 0;
      }
    }
  }

  getImageTransform(): string {
    return `scale(${this.scale}) translate(${this.translateX}px, ${this.translateY}px)`;
  }

  onMouseDown(event: MouseEvent): void {
    if (this.scale > 1) {
      this.isPanning = true;
      this.startX = event.clientX - this.translateX;
      this.startY = event.clientY - this.translateY;
      event.preventDefault();
    }
  }

  onMouseMove(event: MouseEvent): void {
    if (this.isPanning && this.scale > 1) {
      this.translateX = event.clientX - this.startX;
      this.translateY = event.clientY - this.startY;
    }
  }

  onMouseUp(): void {
    this.isPanning = false;
  }

  onMouseLeave(): void {
    this.isPanning = false;
  }

  formatPhoneNumber(phoneCode: string, phoneNumber: string): string {
    if (phoneCode === '+94') {
      return '0' + phoneNumber;
    }
    return phoneCode + phoneNumber;
  }

  get toReceiveAmount(): number {
    return Number(this.transactionDocument?.transAmount) || 0;
  }

  get receivedAmount(): number {
    return Number(this.receivedAmountInput) || 0;
  }

  /** Approve is allowed only once a positive amount is entered. */
  get hasReceivedAmount(): boolean {
    return this.receivedAmount > 0;
  }

  /** Positive = overpaid (goes to wallet), negative = due. Rounded to cents. */
  get balanceAmount(): number {
    return Math.round((this.receivedAmount - this.toReceiveAmount) * 100) / 100;
  }

  openApprovePopup(): void {
    this.receivedAmountInput = '0.00';
    this.isApprovePopUp = true;
  }

  closeApprovePopup(): void {
    this.isApprovePopUp = false;
    this.receivedAmountInput = '';
  }

  /** Keep only digits and one dot, max 2 decimals. */
  onReceivedAmountChange(value: string): void {
    let clean = (value ?? '').replace(/[^0-9.]/g, '');
    const dot = clean.indexOf('.');
    if (dot !== -1) {
      clean =
        clean.slice(0, dot + 1) +
        clean
          .slice(dot + 1)
          .replace(/\./g, '')
          .slice(0, 2);
    }
    // Defer so ngModel picks up the cleaned value
    setTimeout(() => (this.receivedAmountInput = clean));
  }

  onReceivedAmountFocus(): void {
    if (this.receivedAmount === 0) {
      this.receivedAmountInput = '';
    }
  }

  onReceivedAmountBlur(): void {
    this.receivedAmountInput = this.receivedAmount.toFixed(2);
  }

  confirmApprove(): void {
    if (!this.hasReceivedAmount) {
      return;
    }
    this.isApprovePopUp = false;
    this.approveTransaction(this.receivedAmount);
  }

  approveTransaction(actualAmount: number): void {
    this.isLoading = true;
    this.financeService
      .updateTransactionStatus(this.shopId, 'Approved', undefined, actualAmount)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            Swal.fire({
              title: 'Success!',
              text: 'Transaction approved successfully',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false,
              customClass: {
                popup:
                  'bg-white dark:bg-tileBlack text-black dark:text-white rounded-lg pt-2',
                title: 'font-semibold text-lg',
                confirmButton: 'px-6 py-2 rounded-md',
                cancelButton: 'px-6 py-2 rounded-md',
              },
            }).then(() => {
              this.router.navigate([
                'finance/action/govi-trans-finance/view-transactions',
              ]);
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error approving transaction:', error);
          Swal.fire({
            title: 'Error!',
            text:
              (error?.status !== 500 && error?.error?.message) ||
              'Failed to approve transaction',
            icon: 'error',
            confirmButtonColor: '#C40D0D',
            customClass: {
              popup:
                'bg-white dark:bg-tileBlack text-black dark:text-white rounded-lg pt-2',
              title: 'font-semibold text-lg',
              confirmButton: 'px-6 py-2 rounded-md',
              cancelButton: 'px-6 py-2 rounded-md',
            },
          });
        },
      });
  }

  openRejectPopup(): void {
    this.isRejectPopUp = true;
  }

  rejectMembership(): void {
    this.textAreaTouched = true;

    if (!this.text) {
      return;
    }

    this.isRejectPopUp = false;
    this.isLoading = true;
    this.financeService
      .updateTransactionStatus(this.shopId, 'Rejected', this.text)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            Swal.fire({
              title: 'Success!',
              text: 'Transaction rejected successfully',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false,
              customClass: {
                popup:
                  'bg-white dark:bg-tileBlack text-black dark:text-white rounded-lg pt-2',
                title: 'font-semibold text-lg',
                confirmButton: 'px-6 py-2 rounded-md',
                cancelButton: 'px-6 py-2 rounded-md',
              },
            }).then(() => {
              this.router.navigate([
                '/finance/action/govi-trans-finance/view-transactions',
              ]);
              this.transactionDocument.transStatus = 'Rejected';
              this.text = '';
              this.textAreaTouched = false;
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error rejecting transaction:', error);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to reject transaction',
            icon: 'error',
            confirmButtonColor: '#C40D0D',
            customClass: {
              popup:
                'bg-white dark:bg-tileBlack text-black dark:text-white rounded-lg pt-2',
              title: 'font-semibold text-lg',
              confirmButton: 'px-6 py-2 rounded-md',
              cancelButton: 'px-6 py-2 rounded-md',
            },
          });
          this.isRejectPopUp = false;
        },
      });
  }

  onTextareaClick() {
    this.textAreaTouched = true;
  }

  cancelDelete(): void {
    this.isRejectPopUp = false;
    this.text = '';
    this.textAreaTouched = false;
  }
}

interface TransactionDocument {
  id: number;
  transAmount: number;
  paySlip: string;
  transStatus: string;
  driverId: number;
  empId: string;
  firstNameEnglish: string;
  lastNameEnglish: string;
  phoneCode01: string;
  phoneNumber01: string;
}