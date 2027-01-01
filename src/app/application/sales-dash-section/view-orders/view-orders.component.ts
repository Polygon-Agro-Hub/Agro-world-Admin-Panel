import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { FormsModule } from '@angular/forms';
import { SalesDashService } from '../../../services/sales-dash/sales-dash.service';
import { FinalinvoiceService } from '../../../services/invoice/finalinvoice.service';
import { TokenService } from '../../../services/token/services/token.service';
import { PermissionService } from '../../../services/roles-permission/permission.service';
import { PostinvoiceService } from '../../../services/invoice/postinvoice.service';
import { SalesAgentsService } from '../../../services/dash/sales-agents.service';

@Component({
  selector: 'app-view-orders',
  standalone: true,
  imports: [
    HttpClientModule,
    CommonModule,
    LoadingSpinnerComponent,
    NgxPaginationModule,
    FormsModule,
    DropdownModule,
    CalendarModule,
  ],
  templateUrl: './view-orders.component.html',
  styleUrl: './view-orders.component.css',
  providers: [DatePipe],
})
export class ViewOrdersComponent implements OnInit {
  ordersArr: Orders[] = [];
  date: Date | null = null;
  orderedDate: Date | null = null;
  isLoading = false;
  isPopupVisible = false;
  page: number = 1;
  totalItems: number = 0;
  itemsPerPage: number = 10;
  hasData: boolean = true;
  searchText: string = '';
  errorMessage: string | null = null;

  deliveryTypeArr = [
    { deliveryType: 'Once a week', value: 'Once a week' },
    { deliveryType: 'Twice a week', value: 'Twice a week' },
    { deliveryType: 'One Time', value: 'One Time' },
  ];

  paymentStatusArr = [
    { paymentStatus: 'Paid', value: 'Paid' },
    { paymentStatus: 'Pending', value: 'Pending' },
    { paymentStatus: 'Received', value: 'Received' },
  ];

  orderStatusArr = [
    { orderStatus: 'Assigned', value: 'Ordered' },
    { orderStatus: 'Processing', value: 'Processing' },
    { orderStatus: 'Out For Delivery', value: 'Out For Delivery' },
    { orderStatus: 'Ready to Pickup', value: 'Ready to Pickup' },
    { orderStatus: 'Picked up', value: 'Picked up' },
    { orderStatus: 'Collected', value: 'Collected' },
    { orderStatus: 'On the way', value: 'On the way' },
    { orderStatus: 'Delivered', value: 'Delivered' },
    { orderStatus: 'Hold', value: 'Hold' },
    { orderStatus: 'Return', value: 'Return' },
    { orderStatus: 'Return Received', value: 'Return Received' },
    { orderStatus: 'Cancelled', value: 'Cancelled' },
  ].sort((a, b) => a.orderStatus.localeCompare(b.orderStatus)); // A-Z by the label shown

  paymentMethodArr = [
    { paymentMethod: 'Online Payment', value: 'Online Payment' },
    { paymentMethod: 'Pay By Cash', value: 'Pay By Cash' },
  ];

  orderStatusFilter: string = '';
  paymentMethodFilter: string = '';
  paymentStatusFilter: string = '';
  deliveryTypeFilter: string = '';
  selectedAgentFilter: number | string = '';
  agentFilterOptions: Array<{ label: string; value: number }> = [];

  constructor(
    private router: Router,
    private datePipe: DatePipe,
    private finalInvoiceService: FinalinvoiceService,
    private salesDashService: SalesDashService,
    public tokenService: TokenService,
    public permissionService: PermissionService,
    private postInvoiceService: PostinvoiceService,
    private salesAgentsService: SalesAgentsService,
  ) {}

  ngOnInit() {
    this.fetchAllOrders();
    this.fetchApprovedAgents();
  }

  fetchAllOrders(
    page: number = 1,
    limit: number = this.itemsPerPage,
    orderStatus: string = this.orderStatusFilter,
    paymentMethod: string = this.paymentMethodFilter,
    paymentStatus: string = this.paymentStatusFilter,
    deliveryType: string = this.deliveryTypeFilter,
    search: string = this.searchText,
  ) {
    this.isLoading = true;
    this.salesDashService
      .getAllOrders(
        page,
        limit,
        orderStatus,
        paymentMethod,
        paymentStatus,
        deliveryType,
        search,
        this.formatDateForBackend(this.date),
        this.selectedAgentFilter,
        this.formatDateForBackend(this.orderedDate),
      )
      .subscribe(
        (data) => {
          this.isLoading = false;
          this.ordersArr = data.items.map((order: Orders) => {
            return {
              ...order,
              formattedCreatedDate: this.datePipe.transform(
                order.createdAt,
                'd MMM,  y h:mm a',
              ),
              scheduleDateFormattedSL: this.formatDate(order.scheduleDate),
            };
          });

          this.hasData = this.ordersArr.length > 0;
          this.totalItems = data.total;
        },
        (error) => {
          console.error('Error fetch news:', error);
          if (error.status === 401) {
            this.isLoading = false;
          }
        },
      );
  }

  fetchApprovedAgents() {
    this.salesAgentsService
      .getAllSalesAgents(1, 1000, '', 'Approved')
      .subscribe(
        (response: any) => {
          this.agentFilterOptions = (response.items || [])
            .map((agent: any) => ({
              label: agent.empId,
              value: agent.id,
            }))
            .sort(
              (
                firstAgent: { label: string; value: number },
                secondAgent: { label: string; value: number },
              ) =>
                firstAgent.label.localeCompare(secondAgent.label, undefined, {
                  numeric: true,
                }),
            );
        },
        (error) => console.error('Error fetching approved sales agents', error),
      );
  }

  formatDateForBackend(date: Date | null): string {
    if (!date) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onPageChange(event: number) {
    this.page = event;
    this.fetchAllOrders(this.page, this.itemsPerPage);
  }

  applyOrderStatusFilters() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  applyPaymentMethodFilters() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  applyPaymentStatusFilters() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  applydeliveryTypeFilters() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  applyAgentFilter() {
    this.page = 1;
    this.fetchAllOrders(this.page, this.itemsPerPage);
  }

  orderedDateFilter() {
    this.page = 1;
    this.fetchAllOrders(this.page, this.itemsPerPage);
  }

  onOrderedDateClear() {
    this.orderedDate = null;
    this.page = 1;
    this.fetchAllOrders(this.page, this.itemsPerPage);
  }

  dateFilter() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  formatDate(date: Date | string | null): string {
    return date ? this.datePipe.transform(date, 'yyyy-MM-dd') || '' : '';
  }

  formatTotalItems(): string {
    return this.totalItems < 10
      ? '0' + this.totalItems
      : this.totalItems.toString();
  }

  onSearch() {
    this.searchText = this.searchText?.trim() || '';
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  offSearch() {
    this.searchText = '';
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  Back(): void {
    this.router.navigate(['/sales-dash/action']);
  }

  navigatePath(path: string) {
    this.router.navigate([path]);
  }

  async downloadInvoice(orderId: number, invoiceNumber: string): Promise<void> {
    this.isLoading = true;
    try {
      await this.finalInvoiceService.generateAndDownloadInvoice(
        orderId,
        invoiceNumber,
      );
    } catch (error) {
      console.error('Error generating invoice:', error);
      this.errorMessage = 'Failed to generate invoice';
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to generate invoice. Please try again.',
        confirmButtonColor: '#3085d6',
      });
    } finally {
      this.isLoading = false;
    }
  }

  onDateClear() {
    this.fetchAllOrders(
      this.page,
      this.itemsPerPage,
      this.orderStatusFilter,
      this.paymentMethodFilter,
      this.paymentStatusFilter,
      this.deliveryTypeFilter,
      this.searchText,
    );
  }

  isPostInvoiceEnabled(order: Orders): boolean {
    const packingStatus = String(order.packingStatus || '').trim();
    if (Number(order.isPackage) === 1 && packingStatus) {
      return packingStatus.toLowerCase() === 'dispatch';
    }

    const isConfirmed = Number(order.isConfirmed) === 1;
    const isPackage = Number(order.isPackage) === 1;
    const isFinalized = Number(order.isFinalized) === 1;

    return isConfirmed || (isPackage && isFinalized);
  }

  downloadPostInvoice(id: number, tableInvoiceNo: string): void {
    this.isLoading = true;

    this.postInvoiceService
      .generateAndDownloadInvoice(id, tableInvoiceNo)
      .then(() => {})
      .catch((error) => {
        console.error('Error generating invoice:', error);
        this.errorMessage = 'Failed to download invoice';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to download invoice. Please try again.',
          confirmButtonColor: '#3085d6',
        });
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  downloadQRCode(qrCodeUrl: string, invNo: string): void {
    // Extract filename from URL or use invoice number
    const fileName = `QR_${invNo}.png`;

    // Fetch the image from the URL
    fetch(qrCodeUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.blob();
      })
      .then((blob) => {
        // Create a blob URL
        const blobUrl = window.URL.createObjectURL(blob);

        // Create an anchor element
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;

        // Append to body, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Clean up the blob URL
        window.URL.revokeObjectURL(blobUrl);
      })
      .catch((error) => {
        console.error('Error downloading QR code:', error);
        // Optional: Show user-friendly error message
        alert('Failed to download QR code. Please try again.');
      });
  }
}

class Orders {
  id!: number;
  orderId!: number;
  invNo!: string;
  cusId!: string;
  fullDiscount!: number;
  fullTotal!: number;
  amount!: number; // Amount column (post-invoice Grand Total rule)
  empId!: string;
  firstName!: string;
  lastName!: string;
  orderStatus!: string;
  paymentMethod!: string;
  paymentStatus!: number;
  scheduleDate!: Date;
  deliveryType!: string;
  timeSlot!: string;
  createdAt!: Date;
  formattedCreatedDate!: string;
  scheduleDateFormattedSL?: string;
  sheduleType!: string;
  sheduleTime!: string;
  qrCode!: string;
  isConfirmed!: number;
  isPackage!: number;
  isFinalized!: number;
  packingStatus!: string;
}
