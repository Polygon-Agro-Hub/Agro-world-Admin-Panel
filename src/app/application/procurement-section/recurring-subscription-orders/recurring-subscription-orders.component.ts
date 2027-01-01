import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, Subject, Subscription, catchError, switchMap, tap } from 'rxjs';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import {
  ProcumentsService,
  RecurringSubscriptionOrdersResponse,
  RecurringSubscriptionPlanDto,
} from '../../../services/procuments/procuments.service';
import { formatCustomerName, formatPlanDays, formatValidityMonths, planTitle } from './recurring-plan.utils';
import { TokenService } from '../../../services/token/services/token.service';
import { PermissionService } from '../../../services/roles-permission/permission.service';

export type OrderPlanStatus = 'Active' | 'Paused' | 'Finished' | 'Cancelled';
export type OrderPlanKind = 'Recurring' | 'Subscription';

export interface OrderPlan {
  id: number; // orders.id
  kind: OrderPlanKind;
  title: string;
  status: OrderPlanStatus;
  days: string; // e.g. "Wed", "Tue & Thu"
  deliveryType: string;
  customerName: string;
  recentOrderNo: string | null;
  recentOrderStatus: string | null;
  /** Subscription only: price line of the recent order (null = not shown). */
  priceLine: SubscriptionPriceLine | null;
}

export interface SubscriptionPriceLine {
  validity: string; // "12 Months" ('' when unknown)
  total: number; // main + add-ons, per delivery
  mainName: string;
  mainPrice: number;
  addonCount: number;
  addonPrice: number;
}

interface StatusFilter {
  label: string;
  value: OrderPlanStatus | null; // null = All
}

@Component({
  selector: 'app-recurring-subscription-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule, LoadingSpinnerComponent],
  templateUrl: './recurring-subscription-orders.component.html',
  styleUrl: './recurring-subscription-orders.component.css',
})
export class RecurringSubscriptionOrdersComponent implements OnInit, OnDestroy {
  isLoading = false;

  selectedKind: OrderPlanKind = 'Recurring';
  selectedStatus: OrderPlanStatus | null = null;
  selectedPackageId: number | null = null; // Subscription tab only

  readonly summaryCards: { status: OrderPlanStatus; cardClass: string; countClass: string }[] = [
    {
      status: 'Active',
      cardClass: 'bg-[#DFFFDA] border-[#90FC7D] dark:bg-[#1E3A2A] dark:border-[#2F6B45]',
      countClass: 'text-[#2E8B3A] dark:text-[#6EE7A0]',
    },
    {
      status: 'Paused',
      cardClass: 'bg-[#F2F8FF] border-[#8491E7] dark:bg-[#1E2C45] dark:border-[#34508A]',
      countClass: 'text-[#005F9F] dark:text-[#8AB4FF]',
    },
    {
      status: 'Finished',
      cardClass: 'bg-[#FFFED4] border-[#F4D53A] dark:bg-[#3A3620] dark:border-[#7A6F2A]',
      countClass: 'text-[#414751] dark:text-textDark',
    },
    {
      status: 'Cancelled',
      cardClass: 'bg-[#FFF4F2] border-[#FF8585] dark:bg-[#3D2226] dark:border-[#7A3A40]',
      countClass: 'text-[#414751] dark:text-textDark',
    },
  ];

  readonly statusFilters: Record<OrderPlanKind, StatusFilter[]> = {
    Recurring: [
      { label: 'All', value: null },
      { label: 'Active', value: 'Active' },
      { label: 'Finished', value: 'Finished' },
    ],
    Subscription: [
      { label: 'All', value: null },
      { label: 'Active', value: 'Active' },
      { label: 'Paused', value: 'Paused' },
      { label: 'Finished', value: 'Finished' },
      { label: 'Cancelled', value: 'Cancelled' },
    ],
  };

  /** Status counts across both tabs, shown in the summary cards. */
  counts: Record<OrderPlanStatus, number> = { Active: 0, Paused: 0, Finished: 0, Cancelled: 0 };
  orderPlans: OrderPlan[] = [];
  /** Packages in the Subscription tab's dropdown. */
  packageOptions: { label: string; value: number }[] = [];

  private readonly reload$ = new Subject<void>();
  private reloadSub?: Subscription;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private procumentsService: ProcumentsService,
    public permissionService: PermissionService,
    public tokenService: TokenService,
  ) {}

  ngOnInit(): void {
    // Coming back from View All Orders: reopen the tab the plan belongs to (?tab=Subscription)
    const tab = this.route.snapshot.queryParamMap.get('tab');
    if (tab === 'Recurring' || tab === 'Subscription') this.selectedKind = tab;

    // switchMap drops a slow earlier response when the filters change again.
    this.reloadSub = this.reload$
      .pipe(
        tap(() => (this.isLoading = true)),
        switchMap(() =>
          this.procumentsService
            .getRecurringSubscriptionOrders(
              this.selectedKind,
              this.selectedStatus,
              this.selectedKind === 'Subscription' ? this.selectedPackageId : null,
            )
            .pipe(
              // Handle the error here so the reload stream keeps working afterwards.
              catchError((err) => {
                this.onLoadError(err);
                return EMPTY;
              }),
            ),
        ),
      )
      .subscribe((res) => this.applyResponse(res));

    this.loadPlans();
  }

  ngOnDestroy(): void {
    this.reloadSub?.unsubscribe();
  }

  back(): void {
    this.router.navigate(['/procurement']);
  }

  loadPlans(): void {
    this.reload$.next();
  }

  private applyResponse(res: RecurringSubscriptionOrdersResponse): void {
    this.counts = { ...this.counts, ...(res.counts || {}) };
    this.orderPlans = (res.plans || []).map((p) => this.toOrderPlan(p));
    this.packageOptions = (res.packages || []).map((p) => ({ label: p.displayName, value: p.id }));
    this.isLoading = false;
  }

  private onLoadError(err: any): void {
    this.isLoading = false;
    this.orderPlans = [];
    console.error('Error fetching recurring & subscription orders:', err);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err?.error?.error || 'Failed to load recurring and subscription orders.',
      customClass: {
        popup: 'bg-white dark:bg-[#363636] text-gray-800 dark:text-white',
        title: 'font-semibold text-lg',
      },
    });
  }

    private toOrderPlan(p: RecurringSubscriptionPlanDto): OrderPlan {
    const kind: OrderPlanKind = p.ordType === 'Subscription' ? 'Subscription' : 'Recurring';
    let title = planTitle(p.ordType, p.sheduleType, p.packageNames);

    // Subscription tab only: "<packages> Subscription Order" -> "<packages> Subscription".
    // Only the trailing word is removed, so package names (e.g. "... Recurring Test Pack") stay intact.
    if (kind === 'Subscription') {
      title = title.replace(/\s+Order$/i, '').trim();
    }

    return {
      id: p.orderId,
      kind,
      title,
      status: p.status,
      days: formatPlanDays(p.selectedDays) || '--',
      deliveryType: p.delivaryMethod || '--',
      customerName: formatCustomerName(p.title, p.firstName, p.lastName),
      recentOrderNo: p.recentInvNo,
      recentOrderStatus: p.recentStatus,
      priceLine: kind === 'Subscription' ? this.toPriceLine(p) : null,
    };
  }

  /**
   * Prices from ordersubcriptions: packPrice = main package, allPackPrice = main + add-ons
   * (per delivery). Packages come from the recent process order.
   */
  private toPriceLine(p: RecurringSubscriptionPlanDto): SubscriptionPriceLine | null {
    if (!p.recentMainPackage && p.packPrice == null) return null;
    const mainPrice = Number(p.packPrice) || 0;
    const total = p.allPackPrice != null ? Number(p.allPackPrice) || 0 : mainPrice;
    const addonCount = Number(p.recentAddonCount) || 0;
    return {
      validity: formatValidityMonths(p.validityPeriod),
      total,
      mainName: p.recentMainPackage || 'Package',
      mainPrice,
      addonCount,
      addonPrice: Math.max(0, Math.round((total - mainPrice) * 100) / 100),
    };
  }

  countByStatus(status: OrderPlanStatus): number {
    return this.counts[status] ?? 0;
  }

  get currentFilters(): StatusFilter[] {
    return this.statusFilters[this.selectedKind];
  }

  switchKind(kind: OrderPlanKind): void {
    if (this.selectedKind === kind) return;
    this.selectedKind = kind;
    this.selectedStatus = null;
    this.selectedPackageId = null;
    this.orderPlans = [];
    this.loadPlans();
  }

  selectStatus(status: OrderPlanStatus | null): void {
    if (this.selectedStatus === status) return;
    this.selectedStatus = status;
    this.loadPlans();
  }

  /** Full name of the selected package (tooltip, since long names are cut off). */
  get selectedPackageLabel(): string | null {
    return this.packageOptions.find((o) => o.value === this.selectedPackageId)?.label ?? null;
  }

  onPackageChange(): void {
    this.loadPlans();
  }

  statusBadgeClass(status: OrderPlanStatus): string {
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

  viewAllOrders(plan: OrderPlan): void {
    this.router.navigate(['/procurement/recurring-subscription-orders', plan.id, 'orders']);
  }
}
