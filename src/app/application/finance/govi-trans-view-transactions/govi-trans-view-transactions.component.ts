import { CommonModule, Location } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { DropdownModule } from 'primeng/dropdown';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';
import { TokenService } from '../../../services/token/services/token.service';
import { PermissionService } from '../../../services/roles-permission/permission.service';
import { CalendarModule } from 'primeng/calendar';
import { FinanceService } from '../../../services/finance/finance.service';

interface Transactions {
  id: number;
  transactionId: string;
  driverId: string;
  name: string;
  phoneNumber: string;
  status: string;
  amount: number;
  document: string;
  submittedAt: string;
  updatedBy: string;
  updatedAt: string;
}

@Component({
  selector: 'app-govi-trans-view-transactions',
  standalone: true,
  imports: [
    CommonModule,
    DropdownModule,
    HttpClientModule,
    NgxPaginationModule,
    FormsModule,
    LoadingSpinnerComponent,
    CalendarModule,
  ],
  templateUrl: './govi-trans-view-transactions.component.html',
  styleUrl: './govi-trans-view-transactions.component.css',
})
export class GoviTransViewTransactionsComponent implements OnInit {
  transactions: Transactions[] = [];

  searchItem: string = '';
  page: number = 1;
  itemsPerPage: number = 10;
  isLoading = true;
  totalItems: number = 0;
  // false until data arrives, so pagination doesn't reset a restored page to 1
  hasData: boolean = false;

  selectedStatus: string = '';
  date: Date | null = new Date();

  StatusOptions = [
    { label: 'To Review', value: 'To Review' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Approved', value: 'Approved' },
  ];

  constructor(
    private router: Router,
    public tokenService: TokenService,
    public permissionService: PermissionService,
    private location: Location,
    private route: ActivatedRoute,
    private financeSrv: FinanceService,
  ) {}

  ngOnInit(): void {
    this.restoreFiltersFromUrl();
    this.getAllTransactions();
  }

  private restoreFiltersFromUrl(): void {
    const params = this.route.snapshot.queryParamMap;
    const date = params.get('date');

    // null = first visit (keep today), '' = user cleared the date
    if (date !== null) {
      this.date = this.parseDate(date);
    }

    this.selectedStatus = params.get('status') ?? '';
    this.searchItem = params.get('search') ?? '';
    this.page = Number(params.get('page')) || 1;
  }

  private saveFiltersToUrl(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        date: this.formatDate(this.date),
        status: this.selectedStatus || null,
        search: this.searchItem || null,
        page: this.page,
      },
      replaceUrl: true,
    });
  }

  getAllTransactions(): void {
    this.saveFiltersToUrl();
    this.isLoading = true;

    this.financeSrv
      .fetchAllTransactions(
        this.page,
        this.itemsPerPage,
        this.selectedStatus || '',
        this.formatDate(this.date),
        this.searchItem,
      )
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          this.transactions = response.results;
          this.hasData = this.transactions.length > 0;
          this.totalItems = response.total;
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error loading transactions:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error!',
            text: 'Failed to load transactions',
          });
        },
      });
  }

  onPageChange(event: number): void {
    this.page = event;
    this.getAllTransactions();
  }

  searchPlantCareUsers(): void {
    this.searchItem = this.searchItem?.trim() || '';
    this.page = 1;
    this.getAllTransactions();
  }

  clearSearch(): void {
    this.searchItem = '';
    this.page = 1;
    this.getAllTransactions();
  }

  back(): void {
    this.router.navigate(['/finance/action/govi-trans-finance']);
  }

  StatusFilter(): void {
    this.page = 1;
    this.getAllTransactions();
  }

  dateFilter(): void {
    this.page = 1;
    this.getAllTransactions();
  }

  onDateClear(): void {
    this.date = null;
    this.page = 1;
    this.getAllTransactions();
  }

  navigateToAmount(id: number): void {
    const urlTree = this.router.createUrlTree([
      `/finance/action/govi-trans-finance/view-transactions/amount/${id}`,
    ]);
    const fullUrl = this.location.prepareExternalUrl(
      this.router.serializeUrl(urlTree),
    );
    window.open(fullUrl, '_blank');
  }

  navigateToDocument(id: number): void {
    this.router.navigate([
      `/finance/action/govi-trans-finance/view-transactions/document/${id}`,
    ]);
  }

  formatDate(date: Date | null): string {
    if (!date) {
      return '';
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Parse as a local date; new Date('yyyy-MM-dd') would treat it as UTC
  private parseDate(value: string): Date | null {
    const [year, month, day] = value.split('-').map(Number);
    return year && month && day ? new Date(year, month - 1, day) : null;
  }
}
