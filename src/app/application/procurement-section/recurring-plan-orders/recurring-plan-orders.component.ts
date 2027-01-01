import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { EMPTY, Subject, Subscription, catchError, switchMap, tap } from 'rxjs';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import {
  ProcumentsService,
  RecurringPlanDetailDto,
  RecurringPlanProcessOrderDto,
} from '../../../services/procuments/procuments.service';
import {
  formatCustomerName,
  formatPlanDays,
  formatValidityMonths,
  planTitle,
} from '../recurring-subscription-orders/recurring-plan.utils';
import { FinalinvoiceService } from '../../../services/invoice/finalinvoice.service';
import { PostinvoiceService } from '../../../services/invoice/postinvoice.service';
import { TokenService } from '../../../services/token/services/token.service';
import { PermissionService } from '../../../services/roles-permission/permission.service';

/** Status filter options: the retail orders list's statuses (view-retail-orders) plus Cancelled. */
const STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: 'Assigned', value: 'Ordered' },
  { label: 'Cancelled', value: 'Cancelled' },
  { label: 'Delivered', value: 'Delivered' },
  { label: 'Hold', value: 'Hold' },
  { label: 'Out For Delivery', value: 'Out For Delivery' },
  { label: 'Picked Up', value: 'Picked up' },
  { label: 'On the Way', value: 'On the way' },
  { label: 'Processing', value: 'Processing' },
  { label: 'Ready to Pickup', value: 'Ready to Pickup' },
  { label: 'Collected', value: 'Collected' },
  { label: 'Return', value: 'Return' },
  { label: 'Return Received', value: 'Return Received' },
].sort((a, b) => a.label.localeCompare(b.label));

/** Statuses not offered for subscription plans. */
const SUBSCRIPTION_EXCLUDED_STATUSES = ['Picked up', 'Ready to Pickup'];

/** processorders.status -> name shown to users (same as the retail orders list). */
const STATUS_LABELS: Record<string, string> = {
  Ordered: 'Assigned',
};

/** orders.orderApp -> Platform label (other values are shown as stored). */
const PLATFORM_LABELS: Record<string, string> = {
  Marketplace: 'Polygon',
  Dash: 'SalesDash',
};

export interface PlanSummary {
  id: number;
  title: string;
  scheduleLabel: string; // e.g. "Every Wednesday"
  status: 'Active' | 'Paused' | 'Finished' | 'Cancelled';
  customerName: string;
  mobileNumber: string;
  customerType: string;
  isWholesale: boolean;
  companyName: string;
  companyPhone: string;
  isSubscription: boolean;
  totalPrice: number | null; // per delivery: allPackPrice, else packPrice (subscriptions only)
  packages: SubscribedPackage[]; // recent order's packages (subscriptions only)
  addonCount: number;
  timeSlot: string;
  method: string;
  plan: string;
  ordersUntil: string | null; // YYYY-MM-DD
}

export interface SubscribedPackage {
  name: string;
  isAddon: boolean;
  price: number | null;
}

export type PaymentKind = 'Wallet' | 'Card' | 'Cash';

export interface PlanOrder {
  id: number; // processorders.id (used by the invoice services)
  invoiceNo: string;
  platform: string;
  scheduledDate: string | null; // YYYY-MM-DD
  paymentKind: PaymentKind | null;
  paidAmount: number;
  amount: number;
  status: string;
  preInvoiceAvailable: boolean;
  postInvoiceAvailable: boolean;
  qrCodeUrl: string | null;
  qrAvailable: boolean;
  orderedAt: string | null;
}

/** Pill colours per payment kind (matches the designs). */
const PAYMENT_PILL: Record<PaymentKind, { bg: string; text: string }> = {
  Card: { bg: 'bg-[#CFE1FF] dark:bg-[#2A3B5C]', text: 'text-[#3B82F6] dark:text-[#8AB4FF]' },
  Cash: { bg: 'bg-[#BBFFC6] dark:bg-[#1E3A2A]', text: 'text-[#308233] dark:text-[#6EE7A0]' },
  Wallet: { bg: 'bg-[#FFEDCF] dark:bg-[#3A3020]', text: 'text-[#D17A00] dark:text-[#F5B04A]' },
};

@Component({
  selector: 'app-recurring-plan-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule, CalendarModule, LoadingSpinnerComponent],
  templateUrl: './recurring-plan-orders.component.html',
  styleUrl: './recurring-plan-orders.component.css',
})
export class RecurringPlanOrdersComponent implements OnInit, OnDestroy {
  isLoading = false;
  planId: number | null = null;

  // Filters (applied on the server; each change reloads the orders)
  orderedDate: Date | null = null;
  scheduledDate: Date | null = null;
  selectedStatus: string | null = null;
  searchText = '';
  appliedSearch = '';

  // Label is what users see ('Ordered' -> 'Assigned'); value is the DB status sent to the API.
  // Recurring plans get every status; subscription plans drop Picked Up and Ready to Pickup.
  statusOptions = STATUS_OPTIONS;

  plan: PlanSummary | null = null;
  orders: PlanOrder[] = [];

  private readonly reload$ = new Subject<void>();
  private loadSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private procumentsService: ProcumentsService,
    private finalInvoiceService: FinalinvoiceService,
    private postInvoiceService: PostinvoiceService,
    public tokenService: TokenService,
    public permissionService: PermissionService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.planId = Number.isInteger(id) && id > 0 ? id : null;

    if (this.planId === null) {
      this.showLoadError('Invalid order plan.');
      return;
    }

    const planId = this.planId;
    // switchMap drops a slow earlier response when the filters change again.
    this.loadSub = this.reload$
      .pipe(
        tap(() => (this.isLoading = true)),
        switchMap(() =>
          this.procumentsService
            .getRecurringPlanOrders(planId, {
              orderedDate: this.orderedDate ? this.toYmd(this.orderedDate) : null,
              scheduledDate: this.scheduledDate ? this.toYmd(this.scheduledDate) : null,
              status: this.selectedStatus,
              search: this.appliedSearch,
            })
            .pipe(
              // Handle the error here so later filter changes still reload.
              catchError((err) => {
                this.onLoadError(err);
                return EMPTY;
              }),
            ),
        ),
      )
      .subscribe((res) => {
        this.plan = this.toPlanSummary(res.plan);
        this.statusOptions = this.plan.isSubscription
          ? STATUS_OPTIONS.filter((o) => !SUBSCRIPTION_EXCLUDED_STATUSES.includes(o.value))
          : STATUS_OPTIONS;
        this.orders = (res.orders || []).map((o) => this.toPlanOrder(o, res.plan));
        this.isLoading = false;
      });

    this.loadPlanOrders();
  }

  /** Re-fetch the plan's orders with the current filters. */
  loadPlanOrders(): void {
    if (this.planId !== null) this.reload$.next();
  }

  ngOnDestroy(): void {
    this.loadSub?.unsubscribe();
  }

  back(): void {
    // Return to the list on the tab this plan belongs to
    const tab = this.plan?.isSubscription ? 'Subscription' : 'Recurring';
    this.router.navigate(['/procurement/recurring-subscription-orders'], { queryParams: { tab } });
  }

  private onLoadError(err: any): void {
    this.isLoading = false;
    this.orders = [];
    console.error('Error fetching plan orders:', err);
    this.showLoadError(
      err?.status === 404
        ? 'This order plan could not be found.'
        : err?.error?.error || 'Failed to load the plan orders.',
    );
  }

  private showLoadError(text: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text,
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'font-semibold text-lg',
      },
    });
  }

  private toPlanSummary(p: RecurringPlanDetailDto): PlanSummary {
    const isWholesale = p.buyerType === 'Wholesale';
    const days = formatPlanDays(p.selectedDays, true);
    const isSubscription = p.ordType === 'Subscription';
    const toNum = (v: string | number | null | undefined) =>
      v === null || v === undefined || v === '' ? null : Number(v);
    const packages: SubscribedPackage[] = isSubscription
      ? (p.subscribedPackages || []).map((pk) => ({
          name: pk.displayName || '--',
          isAddon: pk.useOfPack === 'Add-on',
          price: toNum(pk.price),
        }))
      : [];

    return {
      id: p.orderId,
      title: planTitle(p.ordType, p.sheduleType, p.packageNames),
      scheduleLabel: days ? `Every ${days}` : '--',
      status: p.status,
      customerName: formatCustomerName(p.title, p.firstName, p.lastName),
      mobileNumber: this.formatPhone(p.phoneCode, p.phoneNumber),
      customerType: isWholesale ? 'Wholesale Buyer' : 'Retail Buyer',
      isWholesale,
      companyName: p.companyName || '--',
      companyPhone: this.formatPhone(p.companyPhoneCode, p.companyPhone),
      isSubscription,
      totalPrice: toNum(p.allPackPrice) ?? toNum(p.packPrice),
      packages,
      addonCount: packages.filter((pk) => pk.isAddon).length,
      timeSlot: p.sheduleTime || '--',
      method: p.delivaryMethod || '--',
      plan: formatValidityMonths(p.validityPeriod) || '--',
      ordersUntil: p.lastSheduleDate,
    };
  }

  /**
   * Amount column = the post-invoice Grand Total: amount when it has a value above 0 (0 = not set); otherwise
   * fullTotal with the original delivery charge swapped for curDlvrCharge (when it has a value).
   */
  private postInvoiceTotal(o: RecurringPlanProcessOrderDto, p: RecurringPlanDetailDto): number {
    const hasValue = (v: unknown) => v !== null && v !== undefined && String(v).trim() !== '';
    if (hasValue(o.amount) && Number(o.amount) !== 0) return Number(o.amount) || 0;

    let total = Number(o.fullTotal) || 0;
    const isDeliveryMethod = String(p.delivaryMethod || '').trim().toLowerCase() === 'delivery';
    if (isDeliveryMethod && hasValue(o.curDlvrCharge)) {
      total = total - (Number(o.deliveryCharge) || 0) + (Number(o.curDlvrCharge) || 0);
    }
    return Math.round(total * 100) / 100;
  }

  private toPlanOrder(o: RecurringPlanProcessOrderDto, p: RecurringPlanDetailDto): PlanOrder {
    const app = p.orderApp ?? '';
    const creditPaid = Number(o.creditPaid) || 0;

    // Pill type: wallet when creditPaid > 0 (wallet orders are stored with paymentMethod 'Card'),
    // otherwise Card / Cash from paymentMethod. The pill's value is always processorders.amount.
    let paymentKind: PaymentKind | null = null;
    if (creditPaid > 0) {
      paymentKind = 'Wallet';
    } else if (o.paymentMethod === 'Card' || o.paymentMethod === 'Cash') {
      paymentKind = o.paymentMethod;
    }
    const paidAmount = paymentKind ? Number(o.amount) || 0 : 0;

    // QR: not available while an order is still unconfirmed (Ordered & isConfirmed = 0).
    const unconfirmed = o.status === 'Ordered' && Number(o.isConfirmed) !== 1;

    return {
      id: o.id,
      invoiceNo: o.invNo || '--',
      platform: PLATFORM_LABELS[app] ?? (app || '--'),
      scheduledDate: o.sheduleDate,
      paymentKind,
      paidAmount,
      amount: this.postInvoiceTotal(o, p),
      status: o.status || '--',
      preInvoiceAvailable: !!o.invNo,
      postInvoiceAvailable: !!o.invNo && this.isPostInvoiceEnabled(o, p),
      qrCodeUrl: o.qrCode,
      qrAvailable: !unconfirmed && !!o.qrCode,
      orderedAt: o.createdAt,
    };
  }

  /** Same rule as the retail orders list (view-retail-orders). */
  private isPostInvoiceEnabled(o: RecurringPlanProcessOrderDto, p: RecurringPlanDetailDto): boolean {
    const isPackage = Number(p.isPackage) === 1;
    const packingStatus = String(o.packingStatus || '').trim();
    if (isPackage && packingStatus) {
      return packingStatus.toLowerCase() === 'dispatch';
    }
    return Number(o.isConfirmed) === 1 || (isPackage && Number(o.isFinalized) === 1);
  }

  paymentPill(kind: PaymentKind): { bg: string; text: string } {
    return PAYMENT_PILL[kind];
  }

  /** "+94", "781668000" -> "+94 78 1668000". */
  private formatPhone(code: string | null, number: string | null): string {
    if (!number) return '--';
    const digits = number.replace(/\s+/g, '');
    const local = digits.length === 9 ? `${digits.slice(0, 2)} ${digits.slice(2)}` : digits;
    return code ? `${code} ${local}` : local;
  }

  /** Orders already come filtered from the server. */
  get filteredOrders(): PlanOrder[] {
    return this.orders;
  }

  /** Date / status filter changed. */
  onFilterChange(): void {
    this.loadPlanOrders();
  }

  onSearch(): void {
    const next = this.searchText.trim();
    if (next === this.appliedSearch) return;
    this.appliedSearch = next;
    this.loadPlanOrders();
  }

  clearSearch(): void {
    const hadSearch = !!this.appliedSearch;
    this.searchText = '';
    this.appliedSearch = '';
    if (hadSearch) this.loadPlanOrders();
  }

  /** Display name for a processorders.status ('Ordered' is shown as 'Assigned'). */
  statusLabel(status: string): string {
    return STATUS_LABELS[status] ?? status;
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'Ordered': // shown as Assigned
      case 'Assigned':
        return 'bg-[#F5FF85] text-[#878216]';
      case 'Processing':
        return 'bg-[#CFE1FF] text-[#3B82F6]';
      case 'Picked up':
        return 'bg-[#BBFFC6] text-[#308233]';
      case 'Out For Delivery':
        return 'bg-[#FCD4FF] text-[#80118A]';
      case 'Ready to Pickup':
        return 'bg-[#ACFBFF] text-[#00818A]';
      case 'Delivered':
        return 'bg-[#BBFFC6] text-[#308233]';
      case 'Return':
        return 'bg-[#FFDCDA] text-[#FF1100]';
      case 'Return Received':
        return 'bg-[#FFDCDA] text-[#FF1100]';
      case 'Cancelled':
        return 'bg-[#DFDFDF] text-[#5C5C5C]';
      case 'Collected':
        return 'bg-[#F8FEA5] text-[#7E8700]';
      case 'Hold':
        return 'bg-[#FFEDCF] text-[#D17A00]';
      case 'On the way':
        return 'bg-[#FFEDCF] text-[#D17A00]';
      default:
        return 'bg-[#EEF0F3] text-[#3F3F3F]';
    }
  }

  planStatusBadgeClass(status: PlanSummary['status']): string {
    switch (status) {
      case 'Active':
        return 'bg-[#90FC7D] text-[#14532D]';
      case 'Paused':
        return 'bg-[#C3DCFD] text-[#19324C]';
      case 'Finished':
        return 'bg-[#99ECE0] text-[#043C36]';
      case 'Cancelled':
        return 'bg-[#FFDAD6] text-[#93000A]';
      default:
        return 'bg-[#EEF0F3] text-[#3F3F3F]';
    }
  }

  viewPreInvoice(order: PlanOrder): void {
    if (!order.preInvoiceAvailable || this.isLoading) return;
    this.runInvoiceDownload(() =>
      this.finalInvoiceService.generateAndDownloadInvoice(order.id, order.invoiceNo),
    );
  }

  viewPostInvoice(order: PlanOrder): void {
    if (!order.postInvoiceAvailable || this.isLoading) return;
    this.runInvoiceDownload(() =>
      this.postInvoiceService.generateAndDownloadInvoice(order.id, order.invoiceNo),
    );
  }

  private runInvoiceDownload(download: () => Promise<unknown>): void {
    this.isLoading = true;
    download()
      .catch((error) => {
        console.error('Error generating invoice:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to download invoice. Please try again.',
          customClass: {
            popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
            title: 'font-semibold text-lg',
          },
        });
      })
      .finally(() => (this.isLoading = false));
  }

  downloadQr(order: PlanOrder): void {
    if (!order.qrAvailable || !order.qrCodeUrl) return;

    fetch(order.qrCodeUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`QR request failed: ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `QR_${order.invoiceNo}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      })
      .catch((error) => {
        console.error('Error downloading QR code:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to download QR code. Please try again.',
          customClass: {
            popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
            title: 'font-semibold text-lg',
          },
        });
      });
  }

  /** Local date as YYYY-MM-DD. */
  private toYmd(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
}
