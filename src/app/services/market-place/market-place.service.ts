import { Injectable } from '@angular/core';
import { environment } from '../../environment/environment';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { TokenService } from '../token/services/token.service';

export interface BuyerRow {
  id: number;
  customerId: string;
  customerName: string;
  buyerType: string;
  customerContact: string;
  agent: string | null;
  orders: number;
  orderValue: number;
}

export interface TotalBuyerValueResponse {
  items: BuyerRow[];
  total: number;
  fullTotal: number;
  agents: string[];
}

@Injectable({
  providedIn: 'root',
})

export class MarketPlaceService {
  private apiUrl = `${environment.API_URL}`;
  private token = this.tokenService.getToken();

  constructor(private http: HttpClient, private tokenService: TokenService) { }

  getCropVerity(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-crop-category`;
    return this.http.get<any>(url, { headers });
  }

  getSubscriptions(buyerType: 'retail' | 'wholesale'): Observable<any[]> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
    const url = `${this.apiUrl}market-place/marketplace-users?buyerType=${buyerType}`;
    return this.http.get<any[]>(url, { headers });
  }

  deleteUser(id: number): Observable<{ status: boolean; message: string }> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
    const url = `${this.apiUrl}market-place/marketplace-dltusers/${id}`;
    return this.http.delete<{ status: boolean; message: string }>(url, { headers });
  }


  getPackageHistory(packageId: number, date: string): Observable<any> {
    const token = this.tokenService.getToken();
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    const url = `${this.apiUrl}market-place/get-marketplace-package-before-date/${packageId}?date=${date}`;
    return this.http.get<any>(url, { headers });
  }

  getProductTypes(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
    const url = `${this.apiUrl}market-place/get-product-type`;
    return this.http.get<any>(url, { headers });
  }

  createProduct(Data: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.post(
      `${this.apiUrl}market-place/add-market-product`,
      Data,
      {
        headers,
      }
    );
  }



  createCoupen(couponData: any): Observable<{ message?: string, result?: any, status: boolean, error?: string }> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http.post<{
      message?: string,
      result?: any,
      status: boolean,
      error?: string
    }>(`${this.apiUrl}market-place/create-coupen`, couponData, { headers }).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 400) {

          return throwError(() => ({
            error: error.error?.error || 'Validation failed',
            status: false,
            httpStatus: error.status
          }));
        } else if (error.status === 409) {

          return throwError(() => ({
            error: error.error?.error || 'Coupon with this code already exists',
            status: false,
            httpStatus: error.status
          }));
        } else {

          return throwError(() => ({
            error: 'An error occurred while creating coupon',
            status: false,
            httpStatus: error.status
          }));
        }
      })
    );
  }

getAllCoupen(
  page: number = 1,
  limit: number = 10,
  category: string,
  status: any,
  types: any,
  search: string,
  usedStatus: string = '',
  sellingStatus: string = ''
): Observable<any> {
  const headers = new HttpHeaders({
    Authorization: `Bearer ${this.token}`,
  });

  let url = `${this.apiUrl}market-place/get-all-coupen?page=${page}&limit=${limit}&category=${category}`;

  if (usedStatus) {
    url += `&usedStatus=${usedStatus}`;
  }

  if (sellingStatus) {
    url += `&sellingStatus=${encodeURIComponent(sellingStatus)}`;
  }

  if (status) {
    url += `&status=${status}`;
  }

  if (types) {
    url += `&types=${types}`;
  }

  if (search) {
    url += `&searchText=${encodeURIComponent(search)}`;
  }

  return this.http.get<any>(url, { headers });
}

  deleteCoupenById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/delete-coupen/${id}`;
    return this.http.delete(url, { headers });
  }

  deleteAllCoupen(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/delete-all-coupen`;
    return this.http.delete(url, { headers });
  }



  getProuctCropVerity(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-product-category`;
    return this.http.get<any>(url, { headers });
  }

  // Main + Recurring + Enabled + valid packages an add-on can be linked to
  getRelatedMainPackages(): Observable<{ status: boolean; data: { id: number; displayName: string }[] }> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.get<{ status: boolean; data: { id: number; displayName: string }[] }>(
      `${this.apiUrl}market-place/get-related-main-packages`,
      { headers },
    );
  }

  createPackage(Data: any, selectedImage: any): Observable<any> {

    const formData = new FormData();

    formData.append('package', JSON.stringify(Data));

    if (selectedImage) {
      formData.append('file', selectedImage);
    }


    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });


    return this.http.post(`${this.apiUrl}market-place/add-package`, formData, {
      headers,
    });
  }

  getProductById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-product-by-id/${id}`;
    return this.http.get<any>(url, { headers });
  }

  updateProduct(Data: any, id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.patch(
      `${this.apiUrl}market-place/edit-market-product/${id}`,
      Data,
      {
        headers,
      }
    );
  }

  updatePackages(Data: any, id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.patch(
      `${this.apiUrl}market-place/edit-market-packages/${id}`,
      Data,
      {
        headers,
      }
    );
  }

  getPackageById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-package-by-id/${id}`;
    return this.http.get<any>(url, { headers });
  }

  getPackageWithDetailsById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    const url = `${this.apiUrl}market-place/get-packagedetails-by-id/${id}`;
    return this.http.get<any>(url, { headers });
  }


  updatePackage(data: any, id: number, base64Image?: string): Observable<any> {

    const cleanedData = {
      ...data,
      Items: data.Items.map((item: any) => ({
        ...item,
        mpItemId: Number(item.mpItemId),
        quantity: Number(item.quantity),
        discountedPrice: Number(item.discountedPrice),
      })),
    };

    const requestBody = {
      package: JSON.stringify(cleanedData),
      file: base64Image,
    };

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http.patch(
      `${this.apiUrl}market-place/edit-product/${id}`,
      requestBody,
      { headers }
    );
  }

  uploadRetailBanner(data: FormData): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
    return this.http.post(`${this.apiUrl}market-place/upload-banner`, data, {
      headers,
    });
  }

  uploadRetailBannerWholesale(data: FormData): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });
    return this.http.post(
      `${this.apiUrl}market-place/upload-banner-wholesale`,
      data,
      { headers }
    );
  }

  updateBannerOrder(feedbacks: { id: number; orderNumber: number }[]) {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.put(
      `${environment.API_URL}market-place/update-banner-order`,
      { feedbacks },
      { headers }
    );
  }

  updateBannerOrderWholesale(feedbacks: { id: number; orderNumber: number }[]) {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.put(
      `${environment.API_URL}market-place/update-banner-order-wholesale`,
      { feedbacks },
      { headers }
    );
  }

  updateBannerOrderWhole(feedbacks: { id: number; orderNumber: number }[]) {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.put(
      `${environment.API_URL}market-place/update-banner-order`,
      { feedbacks },
      { headers }
    );
  }

  deleteBannerRetail(feedbackId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.delete(
      `${this.apiUrl}market-place/delete-banner-retail/${feedbackId}`,
      {
        headers,
      }
    );
  }

  deleteBannerWhole(feedbackId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.delete(
      `${this.apiUrl}market-place/delete-banner-whole/${feedbackId}`,
      {
        headers,
      }
    );
  }

  createProductType(data: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.post(
      `${this.apiUrl}market-place/create-product-type`,
      data,
      {
        headers,
      }
    );
  }

  getAllProductType(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.get(`${this.apiUrl}market-place/view-all-product-type`, {
      headers,
    });
  }

  fetchProductTypes(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-product-type`;
    return this.http.get<any>(url, { headers });
  }


  editPackage(Data: any, selectedImage: any, id: number): Observable<any> {

    const formData = new FormData();

    formData.append('package', JSON.stringify(Data));

    if (selectedImage && selectedImage.toString().startsWith('data:')) {
      formData.append('file', selectedImage);
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.post(
      `${this.apiUrl}market-place/edit-package/${id}`,
      formData,
      {
        headers,
      }
    );
  }

  getAllProductTypeById(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.get(
      `${this.apiUrl}market-place/get-product-type-by-id/${id}`,
      {
        headers,
      }
    );
  }

  editProductType(data: any, id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.patch(
      `${this.apiUrl}market-place/edit-product-type/${id}`,
      data,
      {
        headers,
      }
    );
  }

  deleteProductType(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.delete(
      `${this.apiUrl}market-place/delete-product-type/${id}`,
      {
        headers,
      }
    );
  }

  getAllRetailOrders(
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
    });

    let url = `${this.apiUrl}market-place/get-all-retail-orders?page=${page}&limit=${limit}`;

    if (scheduleDate) {
      url += `&scheduleDate=${scheduleDate}`;
    }

    if (status) {
      url += `&status=${status}`;
    }

    if (method) {
      url += `&method=${method}`;
    }

    if (searchItem) {
      url += `&searchItem=${searchItem}`;
    }

    if (formattedDate) {
      url += `&formattedDate=${formattedDate}`;
    }

    return this.http.get<any>(url, { headers: headers });
  }

  getAllDeliveryCharges(
    searchCity: string = '',
    exactCity: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-all-delivery-charges`;


    let params = new HttpParams();


    if (searchCity) {
      params = params.set('searchItem', searchCity);
    }

    if (exactCity) {
      params = params.set('city', exactCity);
    }

    return this.http.get<any>(url, { headers, params });
  }

  uploadDeliveryCharges(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http
      .post(`${this.apiUrl}market-place/upload-delivery-charges`, formData, {
        headers,
      })
      .pipe(
        catchError((error) => {
          console.error('Upload error:', error);
          return throwError(() => new Error('Failed to upload file'));
        })
      );
  }

  updateDeliveryCharge(data: any, id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    return this.http.post(
      `${this.apiUrl}market-place/edit-delivery-charge/${id}`,
      data,
      { headers }
    );
  }


  checkPackageDisplayName(displayName: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.get<any>(
      `${this.apiUrl}market-place/check-package-name?displayName=${displayName}`,
      { headers }
    );
  }

  fetchAllRetailCustomers(
    page: number = 1,
    limit: number = 10,
    searchText: string = '',
    ratingFilter: string = '',
    cityFilter: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-all-retails-customers?page=${page}&limit=${limit}`;

    if (searchText) {
      url += `&searchText=${searchText}`;
    }

    if (ratingFilter) {
      url += `&ratingFilter=${ratingFilter}`;
    }

    if (cityFilter) {
      url += `&city=${cityFilter}`;
    }

    return this.http.get<any>(url, { headers });
  }

  updateCustomerRating(customerId: string, rateofCus: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.patch<any>(
      `${this.apiUrl}market-place/update-retail-customer-rating/${customerId}`,
      { rateofCus },
      { headers }
    );
  }

  getOrderDetailsById(id: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}market-place/get-define-package-details/${id}`;

    return this.http
      .get<{
        success: boolean;
        data: {
          packages: Array<{
            packageId: number;
            displayName: string;
            productPrice: string | null;
            productTypes: Array<{
              id: number;
              typeName: string | null;
              shortCode: string | null;
              qty: number;
            }>;
          }>;
        };
        message?: string;
      }>(url, { headers })
      .pipe(
        map((response) => {
          if (response.success) {
            return response;
          } else {
            throw new Error(
              response.message || 'Failed to fetch order details'
            );
          }
        }),
        catchError((error) => {
          console.error('Error fetching order details:', error);

          let errorMessage = 'An error occurred while fetching order details';
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          return throwError(() => new Error(errorMessage));
        })
      );
  }

  getAllMarketplaceItems(id: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}market-place/get-marketplace-item/${id}`;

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

  createDefinePackageWithItems(
    packageData: { packageId: string; price: number },
    packageItems: Array<{
      productType: string;
      productId: number;
      qty: number;
      price: number;
    }>
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });


    const requestData = {
      packageData: packageData,
      packageItems: packageItems,
    };




    return this.http
      .post(
        `${this.apiUrl}market-place/create-package-with-items`,
        requestData,
        {
          headers,
        }
      )
      .pipe(
        catchError((error) => {
          console.error('Error in createDefinePackageWithItems:', error);
          return throwError(() => new Error(error));
        })
      );
  }

  fetchAllWholesaleCustomers(
    page: number = 1,
    limit: number = 10,
    searchText: string = '',
    ratingFilter: string = '',
    cityFilter: string = ''
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-all-wholesale-customers?page=${page}&limit=${limit}`;

    if (searchText) {
      url += `&searchText=${searchText}`;
    }

    if (ratingFilter) {
      url += `&ratingFilter=${ratingFilter}`;  // ← new
    }

    if (cityFilter) {
      url += `&city=${cityFilter}`;  // ← new
    }

    return this.http.get<any>(url, { headers });
  }

  updateWholesaleCustomerRating(customerId: string, rateofCus: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.patch<any>(
      `${this.apiUrl}market-place/update-wholesale-customer-rating/${customerId}`,
      { rateofCus },
      { headers }
    );
  }

  fetchUserOrders(
    userId: string,
    statusFilter: string = 'Ordered'
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });


    const url = `${this.apiUrl}market-place/get-user-orders/${userId}?status=${statusFilter}`;

    return this.http.get<any>(url, { headers }).pipe(
      catchError((error) => {

        console.error('Error fetching user orders:', error);
        return throwError(error);
      })
    );
  }

  getAllWholesaleOrders(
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
    });

    let url = `${this.apiUrl}market-place/get-all-wholesale-orders?page=${page}&limit=${limit}`;

    if (scheduleDate) {
      url += `&scheduleDate=${scheduleDate}`;
    }

    if (status) {
      url += `&status=${status}`;
    }

    if (method) {
      url += `&method=${method}`;
    }

    if (searchItem) {
      url += `&searchItem=${searchItem}`;
    }

    if (formattedDate) {
      url += `&formattedDate=${formattedDate}`;
    }

    return this.http.get<any>(url, { headers: headers });
  }

  getCoupen(coupenId: number): Observable<any> {

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.get(`${this.apiUrl}market-place/get-coupen/${coupenId}`, {
      headers,
    });
  }

  updateCoupen(Data: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.post(`${this.apiUrl}market-place/update-coupen`, Data, {
      headers,
    });
  }

  getMarketPlaceDashbordDetails(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/market-dashbord-details`;
    return this.http.get<any>(url, { headers });
  }

  updateProductTypeStatus(id: number, isValid: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    const body = { isValid: isValid };

    return this.http.patch(
      `${this.apiUrl}market-place/update-product-type-status/${id}`,
      body,
      { headers }
    );
  }

  updateWholesaleCustomerCreditLimit(Data: any): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    });
    return this.http.patch(
      `${this.apiUrl}market-place/update-wholesale-customer-credit-limit`,
      Data,
      { headers }
    );
  }

  getTotalBuyerValue(
    page: number = 1,
    limit: number = 10,
    searchItem: string = '',
    agent: string | null = '',
  ): Observable<TotalBuyerValueResponse> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    let url = `${this.apiUrl}market-place/get-total-buyer-value?page=${page}&limit=${limit}`;

    if (searchItem) {
      url += `&searchItem=${encodeURIComponent(searchItem)}`;
    }

    if (agent) {
      url += `&agent=${encodeURIComponent(agent)}`;
    }

    return this.http.get<TotalBuyerValueResponse>(url, { headers: headers });
  }

  getPriceList(type: 'retail' | 'wholesale'): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${this.token}` });
    return this.http.get<any>(`${this.apiUrl}market-place/get-price-list/${type}`, { headers });
  }

  uploadPriceList(type: 'retail' | 'wholesale', items: any[]): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${this.token}` });
    return this.http.post<any>(`${this.apiUrl}market-place/upload-price-list/${type}`, { items }, { headers });
  }

  checkPriceListIds(type: 'retail' | 'wholesale', items: { rowNo: number; productId: number }[]): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `Bearer ${this.token}` });
    return this.http.post<any>(`${this.apiUrl}market-place/check-price-list-ids/${type}`, { items }, { headers });
  }

  updateCoupenStatus(id: number, status: string): Observable<any> {
  const headers = new HttpHeaders({
    Authorization: `Bearer ${this.token}`,
  });
  return this.http.patch<any>(
    `${this.apiUrl}market-place/update-coupen-status/${id}`,
    { status },
    { headers }
  );
}

markCoupenAsSold(id: number): Observable<any> {
  const headers = new HttpHeaders({
    Authorization: `Bearer ${this.token}`,
    'Content-Type': 'application/json',
  });
  return this.http.patch(
    `${this.apiUrl}market-place/mark-coupon-sold/${id}`,
    {},
    {
      headers,
    }
  );
}
}

