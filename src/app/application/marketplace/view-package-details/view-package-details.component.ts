import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MarketPlaceService } from '../../../services/market-place/market-place.service';
import { CommonModule, Location } from '@angular/common';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { LoadingSpinnerComponent } from '../../../components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-view-package-details',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  templateUrl: './view-package-details.component.html',
  styleUrls: ['./view-package-details.component.css'],
})

export class ViewPackageDetailsComponent implements OnInit {
  package: Package | null = null;
  packageDetails: PackageDetails[] = [];
  packageItems: PackageItem[] = [];
  pricingTiers: PricingTier[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private marketPlaceService: MarketPlaceService
  ) {}

  back(): void {
    // navigationId > 1 means the user reached this page from inside the app
    if (window.history.state?.navigationId > 1) {
      this.location.back();
    } else {
      // Opened directly by URL, so there's no previous list to return to
      this.router.navigate(['market/action/view-packages-list']);
    }
  }

  ngOnInit(): void {
    this.fetchPackageDetails();
  }

  fetchPackageDetails(): void {
    this.loading = true;
    this.error = null;

    this.route.params.subscribe((params) => {
      const id = +params['id'];

      this.marketPlaceService
        .getPackageWithDetailsById(id)
        .pipe(
          catchError((error) => {
            this.error = error.message || 'Failed to load package details';
            console.error('API Error:', error);
            return of(null);
          }),
          finalize(() => {
            this.loading = false;
          })
        )
        .subscribe((response) => {
          if (response?.success && response.data) {
            const definePackageTotal = parseFloat(response.data.pricingSummary?.definePackageTotal || '0');
            
            this.package = {
              id: response.data.id,
              displayName: response.data.displayName || 'N/A',
              image: response.data.image || null,
              description: response.data.description || '',
              status: response.data.status || '',
              productPrice: parseFloat(response.data.productPrice || '0'),
              packingFee: parseFloat(response.data.packingFee || '0'),
              serviceFee: parseFloat(response.data.serviceFee || '0'),
              profit: response.data.profit != null ? parseFloat(response.data.profit) : null,
              packageFee: parseFloat(response.data.packageFee || '0'),
              packageType: response.data.packageType || '',
              date: response.data.definePackage?.createdAt || response.data.createdAt || new Date().toISOString(),
              totalPrice: definePackageTotal
            };

            this.pricingTiers = this.buildPricingTiers(this.package, response.data);

            this.packageDetails = response.data.packageDetails?.map(
              (detail: { productType: { typeName: string }; qty: number }) => ({
                typeName: detail.productType.typeName || 'N/A',
                qty: detail.qty || 0,
              })
            ) || [];
            // Product types in A-Z order
            this.packageDetails.sort((a, b) =>
              a.typeName.localeCompare(b.typeName, undefined, { sensitivity: 'base' })
            );

            this.packageItems = response.data.definePackage?.items?.map((item: any) => ({
              productType: item.shortCode || 'N/A',
              productName: item.dN || 'Unknown Product',
              quantity: parseFloat(item.qty) || 0,
              price: parseFloat(item.price) || 0,
            })) || [];
          } else if (response && !response.success) {
            this.error = response.message || 'Package not found';
          } else {
            this.error = 'Invalid package data received';
          }
        });
    });
  }

  get isRecurring(): boolean {
    return this.package?.packageType === 'Recurring';
  }

  // Single tier always; 3/6/12 month tiers for Recurring packages.
  // Profit = Total Price - (Price of Products + Packaging Fee + Service Fee).
  // Only the single profit is stored, so the subscription profits are calculated here.
  private buildPricingTiers(pkg: Package, data: any): PricingTier[] {
    const totalCost = pkg.productPrice + pkg.packingFee + pkg.serviceFee;
    const toNum = (v: any): number | null =>
      v === null || v === undefined || v === '' || isNaN(parseFloat(v)) ? null : parseFloat(v);
    const profitOf = (price: number | null) =>
      price == null ? null : Math.round((price - totalCost) * 100) / 100;

    const tiers: PricingTier[] = [
      {
        title: 'Trial / One-Time',
        price: pkg.packageFee,
        profit: pkg.profit ?? profitOf(pkg.packageFee),
        highlight: true,
      },
    ];

    if (pkg.packageType === 'Recurring') {
      const subscriptions: [string, any][] = [
        ['3 Months Subscription', data.quarterlyPrice],
        ['6 Months Subscription', data.halfYearPrice],
        ['12 Months Subscription', data.annualPrice],
      ];
      for (const [title, raw] of subscriptions) {
        const price = toNum(raw);
        tiers.push({ title, price, profit: profitOf(price), highlight: false });
      }
    }
    return tiers;
  }

  formatCurrency(value: number): string {
    return 'Rs. ' + (value || 0).toFixed(2);
  }
}

interface Package {
  id: number;
  displayName: string;
  image: string | null;
  description: string;
  status: string;
  productPrice: number;
  packingFee: number;
  serviceFee: number;
  profit: number | null;
  packageFee: number;
  packageType: string;
  date?: string;
  totalPrice?: number;
}

interface PricingTier {
  title: string;
  price: number | null;
  profit: number | null;
  highlight: boolean;
}

interface PackageDetails {
  typeName: string;
  qty: number;
}

interface PackageItem {
  productType: string;
  productName: string;
  quantity: number;
  price: number;
}