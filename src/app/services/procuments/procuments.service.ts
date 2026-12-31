import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from '../token/services/token.service';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environment/environment';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

interface OrderPackageResponse {
  invNo: string;
  packages: Package[];
}

interface Package {
  packageId: number;
  displayName: string;
  productPrice: number;
  productTypes: ProductType[];
}

interface ProductType {
  id: number;
  typeName: string;
  productId: number;
  qty: number;
  price: number;
  displayName: string;
  shortCode: string;
}

export interface RecurringSubscriptionPlanDto {
  orderId: number;
  ordType: 'Regular' | 'Subscription';
  sheduleType: 'Once a Week' | 'Twice a Week';
  selectedDays: string[]; // e.g. ["Su"], ["Tu", "Th"]
  delivaryMethod: string | null;
  title: string | null; // marketplaceusers
  firstName: string | null;
  lastName: string | null;
  status: 'Active' | 'Paused' | 'Finished' | 'Cancelled';
  recentInvNo: string | null;
  recentStatus: string | null;
  recentSheduleDate: string | null; // YYYY-MM-DD
  validityPeriod: number | null; // weeks
  packPrice: string | number | null; // main package price per delivery
  allPackPrice: string | number | null; // main + add-ons per delivery
  recentMainPackage: string | null;
  recentAddonCount: number | string | null;
  packageNames: string[];
}

export interface RecurringSubscriptionOrdersResponse {
  status: boolean;
  counts: Record<'Active' | 'Paused' | 'Finished' | 'Cancelled', number>;
  plans: RecurringSubscriptionPlanDto[];
  packages: { id: number; displayName: string }[];
}

export interface RecurringPlanDetailDto {
  orderId: number;
  ordType: 'Regular' | 'Subscription';
  orderApp: string | null;
  isPackage: number | null;
  sheduleType: 'Once a Week' | 'Twice a Week';
  selectedDays: string[];
  sheduleTime: string | null;
  delivaryMethod: string | null;
  validityPeriod: number | null; // weeks
  status: 'Active' | 'Paused' | 'Finished' | 'Cancelled';
  lastSheduleDate: string | null; // YYYY-MM-DD
  packPrice: string | number | null; // ordersubcriptions.packPrice
  allPackPrice: string | number | null; // ordersubcriptions.allPackPrice (main + add-ons per delivery)
  /** Packages of the most recent process order, main first. */
  subscribedPackages: {
    id: number;
    displayName: string;
    useOfPack: 'Main' | 'Add-on';
    price: string | number | null;
    qty: number | null;
  }[];
  title: string | null;
  firstName: string | null;
  lastName: string | null;
  phoneCode: string | null;
  phoneNumber: string | null;
  buyerType: string | null;
  companyName: string | null;
  companyPhoneCode: string | null;
  companyPhone: string | null;
  packageNames: string[];
}

export interface RecurringPlanProcessOrderDto {
  id: number;
  invNo: string | null;
  sheduleDate: string | null; // YYYY-MM-DD
  paymentMethod: string | null; // 'Card' | 'Cash'
  isPaid: number | null;
  amount: string | number | null; // shown in the payment method pill
  fullTotal: string | number | null; // Amount column fallback when amount is NULL
  deliveryCharge: string | number | null; // original delivery charge (inside fullTotal)
  curDlvrCharge: string | number | null; // current delivery charge
  creditPaid: string | number | null; // wallet
  moneyPaid: string | number | null; // card / cash
  status: string | null;
  isConfirmed: number | null;
  isFinalized: number | null;
  qrCode: string | null;
  packingStatus: string | null; // 'Todo' | 'Dispatch'
  createdAt: string | null;
}

export interface RecurringPlanOrdersResponse {
  status: boolean;
  plan: RecurringPlanDetailDto;
  orders: RecurringPlanProcessOrderDto[];
}

export interface DistributionCenterDto {
  comCenId: number;
  value: string;
  label: string;
  fullName: string;
}

export interface ShortageFinalizeItemDto {
  shortageAssignedId: number;
  shortageKg: number;
  ceilingPercent: number;
  status: string;
  comCenId: number | null;
  marketPricePerKg: number;
  mpItemId: number;
  itemName: string;
  imageUrl: string | null;
  assignedBy: string;
  distributionCenters?: DistributionCenterDto[];
  selectedDC?: DistributionCenterDto | null;
}

export interface FinalizeShortagePayload {
  shortageAssignedId: number;
  comCenId: number;
  ceilingPercent: number;
}

export interface MismatchReport {
  id: number;
  driverId: string;
  loaded: number;
  unloaded: number;
  missing: number;
  crates: string;
  distributionCentre: string;
  reportedAt: string;
}


@Injectable({
  providedIn: 'root',
})
export class ProcumentsService {
  private apiUrl = `${environment.API_URL}`;
  private token = this.tokenService.getToken();

  constructor(private http: HttpClient, private tokenService: TokenService) { }

  getRecievedOrdersQuantity(
    page: number,
    limit: number,
    filterType: string = '',
    date: string,
    search: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/get-received-orders?page=${page}&limit=${limit}`;

    if (filterType) {
      url += `&filterType=${filterType}`;
    }

    if (date) {
      url += `&date=${date}`;
    }

    if (search) {
      url += `&search=${search}`;
    }
    return this.http.get<any>(url, { headers });
  }

  getAllOrdersWithProcessInfo(
    page: number,
    limit: number,
    statusFilter: string = '',
    dateFilter: string = '',
    dateFilter1: string = '',
    searchText: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/orders-process-info?page=${page}&limit=${limit}`;

    if (statusFilter) {
      url += `&statusFilter=${statusFilter}`;
    }

    if (dateFilter) {
      url += `&dateFilter=${dateFilter}`;
    }

    if (dateFilter1) {
      url += `&dateFilter1=${dateFilter1}`;
    }

    if (searchText) {
      url += `&searchText=${searchText}`;
    }

    // if (search) {
    //   url += `&search=${encodeURIComponent(search)}`;
    // }

    return this.http.get<any>(url, { headers });
  }

  getOrderDetailsById(
    id: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });


    let url = `${this.apiUrl}procument/get-order-details/${id}`;

    return this.http.get<any>(url, { headers });
  }

  getAllMarketplaceItems(orderId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/get-marketplace-item/${orderId}`;

    return this.http.get<any>(url, { headers }).pipe(
      map((response) => {
        if (response.success) {
          return response.data;
        } else {
          throw new Error(response.message);
        }
      }),
      catchError((error) => {
        console.error('Error fetching marketplace items:', error);
        return throwError(
          () =>
            new Error(
              error.error?.message ||
              'An error occurred while fetching marketplace items'
            )
        );
      })
    );
  }

  createOrderPackageItems(
    orderPackageId: number,
    products: any[]
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    // Structure the data to match the endpoint's expected format
    const requestData = {
      orderPackageId: orderPackageId,
      products: products,
    };

    return this.http
      .post(`${this.apiUrl}procument/add-order-package-item`, requestData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in createOrderPackageItems:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  getAllOrdersWithProcessInfoCompleted(
    page: number,
    limit: number,
    dateFilter: string = '',
    searchTerm: string = '',
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/orders-process-info-completed?page=${page}&limit=${limit}`;

    if (dateFilter) {
      url += `&dateFilter=${dateFilter}`;
    }

    if (searchTerm) {
      url += `&searchTerm=${searchTerm}`;
    }

    return this.http.get<any>(url, { headers });
  }

  // In your procurement service
  updateOrderPackagePackingStatus(
    orderPackageId: number,
    orderId: number,
    status: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http
      .put(
        `${this.apiUrl}procument/update-order-package-status`, // Remove the ID from URL
        { orderPackageId, orderId, status }, // Send both fields in body
        { headers }
      )
      .pipe(
        catchError((error) => {
          console.error('Error in updateOrderPackagePackingStatus:', error);
          return throwError(() => error);
        })
      );
  }

  getOrderPackagesByOrderId(orderId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/order-packages/${orderId}`;

    return this.http.get<any>(url, { headers }).pipe(
      map((response) => {
        if (response.success) {
          return {
            invNo: response.data.invNo,
            packages: response.data.packages,
            additionalItems: response.additionalItems
          };
        } else {
          throw new Error(response.message);
        }
      }),
      catchError((error) => {
        console.error('Error fetching order packages:', error);
        return throwError(
          () =>
            new Error(
              error.error?.message ||
              'An error occurred while fetching order packages'
            )
        );
      })
    );
  }

  updateOrderPackageItems(
    orderPackageId: number,
    products: any[]
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    // Structure the data to match the endpoint's expected format
    const requestData = {
      orderPackageId: orderPackageId,
      products: products,
    };

    return this.http
      .put(`${this.apiUrl}procument/update-order-package-items`, requestData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in updateOrderPackageItems:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  getAllOrdersWithProcessInfoDispatched(
    page: number,
    limit: number,
    dateFilter: string = '',
    searchTerm: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/orders-process-info-dispatched?page=${page}&limit=${limit}`;

    if (dateFilter) {
      url += `&dateFilter=${dateFilter}`;
    }

    if (searchTerm) {
      url += `&searchTerm=${searchTerm}`;
    }

    return this.http.get<any>(url, { headers });
  }

  updateDefinePackageItemData(array: any, id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/update-define-package-data`;

    // Send the array as a named field in the body
    return this.http.post<any>(url, { definePackageItems: array, orderId: id }, { headers });
  }

  getExcludedItems(orderId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });


    let url = `${this.apiUrl}procument/get-excluded-items/${orderId}`;

    return this.http.get<any>(url, { headers });
  }

  getDistributionOrders(
    page: number,
    limit: number,
    centerId: string = '',
    deliveryDate: string = '',
    search: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/get-distribution-orders?page=${page}&limit=${limit}`;

    if (centerId) {
      url += `&centerId=${centerId}`;
    }

    if (deliveryDate) {
      url += `&deliveryDate=${deliveryDate}`;
    }

    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }

    return this.http.get<any>(url, { headers });
  }

  getAllCenters(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/get-all-distribution-centers`;

    return this.http.get<any>(url, { headers });
  }

  // ---------------------------------------------------------------------
  // Shortage Finalization
  // ---------------------------------------------------------------------

  getShortageDistributionCenters(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage/distribution-centers`;

    return this.http.get<any>(url, { headers });
  }

  getShortageToFinalizeList(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage/to-finalize`;

    return this.http.get<any>(url, { headers });
  }

  getShortageFinalizedList(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage/finalized`;

    return this.http.get<any>(url, { headers });
  }

  finalizeShortageAssigned(
    shortageAssignedId: number,
    comCenId: number,
    ceilingPercent: number
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage/finalize`;

    return this.http.put<any>(
      url,
      { shortageAssignedId, comCenId, ceilingPercent },
      { headers }
    );
  }

  getShortageDetails(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage-details`;

    return this.http.get<any>(url, { headers });
  }

  getShortageDetailsById(id: number | string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage-details/${id}`;

    return this.http.get<any>(url, { headers });
  }

  assignShortage(id: number | string, data: { comCenId: number; qty: number; ceilling: number }): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/assign-shortage/${id}`;

    return this.http.post<any>(url, data, { headers });
  }

  getShortageAssignedDetails(id: number | string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/shortage-assigned-details/${id}`;

    return this.http.get<any>(url, { headers });
  }

  getAllShortageAssignedDetails(date?: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let url = `${this.apiUrl}procument/get-all-shortage-details`;

    if (date) {
      url += `?date=${date}`;
    }

    return this.http.get<any>(url, { headers });
  }

  createPackingTargetLimit(tarValue: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    // Structure the data to match the endpoint's expected format
    const requestData = {
      tarValue: tarValue,
    };

    return this.http
      .post(`${this.apiUrl}procument/add-packing-target-limit`, requestData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in createPackingTargetLimit:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  getLatestPackingTargetLimit(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http
      .get(`${this.apiUrl}procument/get-latest-packing-target-limit`, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in getLatestPackingTargetLimit:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  getLoadMismatchReportsToday(date?: string): Observable<MismatchReport[]> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let params = new HttpParams();
    if (date) {
      params = params.set('date', date); // format: YYYY-MM-DD
    }

    const url = `${this.apiUrl}procument/get-load-mismatch-reports-today`;

    return this.http
      .get<{ success: boolean; total: number; data: MismatchReport[] }>(url, {
        headers,
        params,
      })
      .pipe(
        map((response) => {
          if (response.success) {
            return response.data;
          }
          throw new Error('Failed to fetch load mismatch reports');
        }),
        catchError((error) => {
          console.error('Error fetching load mismatch reports:', error);
          return throwError(
            () =>
              new Error(
                error.error?.message ||
                'An error occurred while fetching load mismatch reports'
              )
          );
        })
      );
  }

  getTransportLoadFullDetails(loadedItemId: number | string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http
      .get(`${this.apiUrl}procument/get-transport-load-full-details/${loadedItemId}`, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in getTransportLoadFullDetails:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  updateTransportLoadRecommendation(transportId: number | string, recomandation: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const body = {
      transportId,
      recomandation,
    };

    return this.http
      .put(`${this.apiUrl}procument/transport-load/update-recommendation`, body, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in updateTransportLoadRecommendation:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  createCrate(labelName: string, weight: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    // Structure the data to match the endpoint's expected format
    const requestData = {
      labelName: labelName,
      weight: weight,
    };

    return this.http
      .post(`${this.apiUrl}procument/create-crate`, requestData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in createCrate:', error);
          return throwError(() => error);
        })
      );
  }

  updateCrate(id: number, labelName: string, weight: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    // Structure the data to match the endpoint's expected format
    const requestData = {
      labelName: labelName,
      weight: weight,
    };

    return this.http
      .put(`${this.apiUrl}procument/update-crate/${id}`, requestData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in updateCrate:', error);
          return throwError(() => error);
        })
      );
  }

  getCrateById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http
      .get(`${this.apiUrl}procument/get-crate/${id}`, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Error in getCrateById:', error);
          return throwError(() => error);
        })
      );
  }

  getManageContainerSizes(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/get-manage-container-sizes`;

    return this.http.get<any>(url, { headers });
  }

  deleteManageContainerSize(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http.delete<any>(
      `${this.apiUrl}procument/delete-manage-container-size/${id}`,
      { headers }
    );
  }

  reorderContainerSizes(orderedIds: number[]): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/reorder-container-sizes`;

    return this.http.put<any>(url, { orderedIds }, { headers });
  }

  getAllOrders(
    page: number,
    limit: number,
    status: string = '',
    method: string = '',
    searchItem: string = '',
    formattedDate: string = '',
    scheduleDate: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let params = new HttpParams().set('page', page).set('limit', limit);

    if (status) params = params.set('status', status);
    if (method) params = params.set('method', method);
    if (searchItem) params = params.set('searchItem', searchItem);
    if (formattedDate) params = params.set('formattedDate', formattedDate);
    if (scheduleDate) params = params.set('scheduleDate', scheduleDate);

    const url = `${this.apiUrl}procument/get-all-order`;

    return this.http.get<any>(url, { headers, params });
  }

  downloadOrders(filters: {
    orderedFrom?: string;
    orderedTo?: string;
    scheduledFrom?: string;
    scheduledTo?: string;
    confirmation?: string;
  }): Observable<Blob> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let params = new HttpParams();

    if (filters.orderedFrom) params = params.set('orderedFrom', filters.orderedFrom);
    if (filters.orderedTo) params = params.set('orderedTo', filters.orderedTo);
    if (filters.scheduledFrom) params = params.set('scheduledFrom', filters.scheduledFrom);
    if (filters.scheduledTo) params = params.set('scheduledTo', filters.scheduledTo);
    if (filters.confirmation) params = params.set('confirmation', filters.confirmation);

    const url = `${this.apiUrl}procument/download-orders`;

    return this.http.get(url, { headers, params, responseType: 'blob' });
  }

  getCollectionEndShift(date: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const params = new HttpParams().set('date', date);
    const url = `${this.apiUrl}procument/get-end-collection-shift`;

    return this.http.get<any>(url, { headers, params });
  }

  endCollectionShift(date: string, ids: number[]): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}procument/end-collection-shift`;

    return this.http.post<any>(url, { date, ids }, { headers });
  }

  getRecurringSubscriptionOrders(
    kind: 'Recurring' | 'Subscription',
    status?: string | null,
    packageId?: number | null,
  ): Observable<RecurringSubscriptionOrdersResponse> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let params = new HttpParams().set('kind', kind);
    if (status) params = params.set('status', status);
    if (packageId) params = params.set('packageId', String(packageId));

    const url = `${this.apiUrl}procument/get-recurring-subscription-orders`;
    return this.http.get<RecurringSubscriptionOrdersResponse>(url, { headers, params });
  }

  getRecurringPlanOrders(
    orderId: number,
    filters: {
      orderedDate?: string | null; // YYYY-MM-DD
      scheduledDate?: string | null; // YYYY-MM-DD
      status?: string | null;
      search?: string | null;
    } = {},
  ): Observable<RecurringPlanOrdersResponse> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    let params = new HttpParams();
    if (filters.orderedDate) params = params.set('orderedDate', filters.orderedDate);
    if (filters.scheduledDate) params = params.set('scheduledDate', filters.scheduledDate);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());

    const url = `${this.apiUrl}procument/get-recurring-plan-orders/${orderId}`;
    return this.http.get<RecurringPlanOrdersResponse>(url, { headers, params });
  }
}


