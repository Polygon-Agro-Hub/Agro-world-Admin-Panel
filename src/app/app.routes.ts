import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard.service';
import { LoginComponent } from './application/main-components/login/login.component';
import { SignupComponent } from './application/main-components/signup/signup.component';
import { ForgotPasswordComponent } from './application/main-components/forgot-password/forgot-password.component';
import { PlantcareComponent } from './application/plant-care-app/plantcare/plantcare.component';
import { SteckholdersComponent } from './application/steckholders-section/steckholders/steckholders.component';
import { ReportComponent } from './application/report-section/report/report.component';
import { FieldofficersComponent } from './application/fieldofficers/fieldofficers.component';
import { ManageContentComponent } from './application/plant-care-app/manage-content/manage-content.component';
import { OngoingCultivationComponent } from './application/plant-care-app/ongoing-cultivation/ongoing-cultivation.component';
import { ViewCropCalanderComponent } from './application/plant-care-app/view-crop-calander/view-crop-calander.component';
import { CreateNewsComponent } from './application/plant-care-app/create-news/create-news.component';
import { CreateCropCalenderComponent } from './application/plant-care-app/create-crop-calender/create-crop-calender.component';
import { AddBlockWordsComponent } from './application/plant-care-app/add-block-words/add-block-words.component';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { CreateMarketPriceComponent } from './application/plant-care-app/create-market-price/create-market-price.component';
import { ManageMarketPriceComponent } from './application/plant-care-app/manage-market-price/manage-market-price.component';
import { CreateCropCalenderAddDaysComponent } from './application/plant-care-app/create-crop-calender-add-days/create-crop-calender-add-days.component';
import { ViewPlantcareUsersComponent } from './application/steckholders-section/view-plantcare-users/view-plantcare-users.component';
import { EditPlantcareUsersComponent } from './application/steckholders-section/edit-plantcare-users/edit-plantcare-users.component';
import { AdminUsersComponent } from './application/steckholders-section/admin-users/admin-users.component';
import { CreateAdminUserComponent } from './application/steckholders-section/create-admin-user/create-admin-user.component';
import { ViewCollectiveOfficerComponent } from './application/steckholders-section/view-collective-officer/view-collective-officer.component';
import { CollectionOfficerReportComponent } from './application/report-section/collection-officer-report/collection-officer-report.component';
import { CollectionOfficerReportViewComponent } from './application/collection-officer-app/collection-officer-report-view/collection-officer-report-view.component';
import { CollectiveofficersPersonalComponent } from './application/collection-officer-app/collectiveofficers-personal/collectiveofficers-personal.component';
import { CollectiveofficersCompanyComponent } from './application/collection-officer-app/collectiveofficers-company/collectiveofficers-company.component';
import { CollectiveofficersBankDetailsComponent } from './application/collection-officer-app/collectiveofficers-bank-details/collectiveofficers-bank-details.component';
import { CollectionofficerDistrictReportComponent } from './application/report-section/collectionofficer-district-report/collectionofficer-district-report.component';
import { EditAdminMeUserComponent } from './application/main-components/edit-admin-me-user/edit-admin-me-user.component';
import { ReportsFarmerListComponent } from './application/plant-care-app/reports-farmer-list/reports-farmer-list.component';
import { FixedAssetCategoryComponent } from './application/plant-care-app/fixed-asset-category/fixed-asset-category.component';
import { BuildingFixedAssetComponent } from './application/plant-care-app/building-fixed-asset/building-fixed-asset.component';
import { LandFixedAssetComponent } from './application/plant-care-app/land-fixed-asset/land-fixed-asset.component';
import { MachToolsFixeedAssetsComponent } from './application/plant-care-app/mach-tools-fixeed-assets/mach-tools-fixeed-assets.component';
import { ReportCurrentAssertsComponent } from './application/plant-care-app/report-current-asserts/report-current-asserts.component';
import { CurrentAssetsViewComponent } from './application/plant-care-app/current-assets-view/current-assets-view.component';
import { CurrentAssetRecordComponent } from './application/plant-care-app/current-asset-record/current-asset-record.component';
import { ViewCropTaskComponent } from './application/plant-care-app/view-crop-task/view-crop-task.component';
import { SlaveCropCalendarComponent } from './application/plant-care-app/slave-crop-calendar/slave-crop-calendar.component';
import { EditTaskComponent } from './application/plant-care-app/edit-task/edit-task.component';
import { PublicForumComponent } from './application/plant-care-app/public-forum/public-forum.component';
import { UserCropCalendarComponent } from './application/plant-care-app/user-crop-calendar/user-crop-calendar.component';
import { UserTaskEditComponent } from './application/plant-care-app/user-task-edit/user-task-edit.component';
import { AddNewCropCalanderTaskComponent } from './application/plant-care-app/add-new-crop-calander-task/add-new-crop-calander-task.component';
import { ViewUserProfileComponent } from './application/steckholders-section/view-user-profile/view-user-profile.component';
import { CollectionAllViewComponent } from './application/collection-hub-section/collection-all-view/collection-all-view.component';
import { ViewCurrentMarketPriceComponent } from './application/collection-hub-section/view-current-market-price/view-current-market-price.component';
import { MarketPriceBulkDeleteComponent } from './application/collection-hub-section/market-price-bulk-delete/market-price-bulk-delete.component';
import { MarketPriceBulkUploadComponent } from './application/collection-hub-section/market-price-bulk-upload/market-price-bulk-upload.component';
import { CollectionHubComponent } from './application/collection-hub-section/collection-hub/collection-hub.component';
import { ViewComplainComponent } from './application/collection-hub-section/view-complain/view-complain.component';
import { ViewSelectedComplainComponent } from './application/collection-hub-section/view-selected-complain/view-selected-complain.component';
import { PaymentSlipReportComponent } from './application/report-section/payment-slip-report/payment-slip-report.component';
import { AddCollectionCenterComponent } from './application/collection-hub-section/add-collection-center/add-collection-center.component';
import { FarmerListReportComponent } from './application/report-section/farmer-list-report/farmer-list-report.component';
import { CollectionOfficerProvinceReportComponent } from './application/report-section/collection-officer-province-report/collection-officer-province-report.component';
import { MarketPlaceDashbordComponent } from './application/marketplace/market-place-dashbord/dashbord/market-place-dashbord.component';
import { MarketPlaceActionsComponent } from './application/marketplace/market-place-actions/market-place-actions.component';
import { CreateCropGroupComponent } from './application/plant-care-app/create-crop-group/create-crop-group.component';
import { ViewCropGroupComponent } from './application/plant-care-app/view-crop-group/view-crop-group.component';
import { MarketAddProductComponent } from './application/marketplace/market-add-product/market-add-product.component';
import { ViewProductsListComponent } from './application/marketplace/view-products-list/view-products-list.component';
import { CreateVarietyComponent } from './application/plant-care-app/create-variety/create-variety.component';
import { ViewVarietyComponent } from './application/plant-care-app/view-variety/view-variety.component';
import { AddCoupenComponent } from './application/marketplace/add-coupen/add-coupen.component';
import { UserBulkUploadComponent } from './application/steckholders-section/user-bulk-upload/user-bulk-upload.component';
import { ViewCoupenComponent } from './application/marketplace/view-coupen/view-coupen.component';
import { EditCollectionCenterComponent } from './application/collection-hub-section/edit-collection-center/edit-collection-center.component';
import { AddPackageComponent } from './application/marketplace/add-package/add-package.component';
import { MonthlyReportComponent } from './application/report-section/monthly-report/monthly-report.component';
import { CreateCompanyComponent } from './application/collection-hub-section/create-company/create-company.component';
import { ManageCompanyComponent } from './application/collection-hub-section/manage-company/manage-company.component';
import { CollectiveofficersEditComponent } from './application/collection-officer-app/collectiveofficers-edit/collectiveofficers-edit.component';
import { SalesDashDbComponent } from './application/sales-dash-section/sales-dash-db/sales-dash-db.component';
import { SalesDashComponent } from './application/sales-dash-section/sales-dash/sales-dash.component';
import { ComplaintsDashbordComponent } from './application/Complaints/complaints-dashbord/complaints-dashbord.component';
import { OptOutFeedbacksComponent } from './application/plant-care-app/opt-out-feedbacks/opt-out-feedbacks.component';
import { CreateFeedbackComponent } from './application/plant-care-app/create-feedback/create-feedback.component';
import { CollectionCenterViewComplainComponent } from './application/collection-hub-section/collection-center-view-complain/collection-center-view-complain.component';
import { SalesTargetComponent } from './application/sales-dash-section/sales-target/sales-target.component';
import { RoleSelectionComponent } from './application/settings-section/role-selection/role-selection.component';
import { PermissionAreaComponent } from './application/settings-section/permission-area/permission-area.component';
import { PlatCareDashbordComponent } from './application/plant-care-app/plant-care-dashbord/dashbord/plat-care-dashbord.component';
import { DashboardMainComponent } from './application/steckholders-section/stackholder-dashboard/dashboard-main/dashboard-main.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { ManageApplicationsComponent } from './application/Complaints/manage-applications/manage-applications.component';
import { AddComplainCategoriesComponent } from './application/Complaints/add-complain-categories/add-complain-categories.component';
import { ManageComplaintsCategoriesComponent } from './application/Complaints/manage-complaints-categories/manage-complaints-categories.component';
import { EditComplainCagegoriesComponent } from './application/Complaints/edit-complain-cagegories/edit-complain-cagegories.component';
import { CollectionCenterDashboardComponent } from './application/collection-hub-section/collection-center-dashboard/collection-center-dashboard.component';
import { AddDailyTargetComponent } from './application/collection-hub-section/add-daily-target/add-daily-target.component';
import { MarketEditProductComponent } from './application/marketplace/market-edit-product/market-edit-product.component';
import { CustomersComponent } from './application/sales-dash-section/customers/customers.component';
import { ViewCollectiveOfficerProfileComponent } from './application/steckholders-section/view-collective-officer-profile/view-collective-officer-profile.component';
import { PermissionGuard } from './guards/permission.guard';
import { Status451Component } from './components/status-451/status-451.component';
import { ViewOfficerTargetComponent } from './application/steckholders-section/view-officer-target/view-officer-target.component';
import { ViewCompanyHeadComponent } from './application/collection-hub-section/view-company-head/view-company-head/view-company-head.component';
import { CreateCenterHeadComponent } from './application/collection-hub-section/create-center-head/create-center-head/create-center-head.component';
import { EditCenterHeadComponent } from './application/collection-hub-section/edit-center-head/edit-center-head/edit-center-head.component';
import { ViewCenterComplainComponent } from './application/Complaints/view-center-complain/view-center-complain.component';
import { ViewSalesAgentsComponent } from './application/collection-hub-section/view-sales-agents/view-sales-agents.component';
import { CreateSalesAgentsComponent } from './application/sales-dash-section/create-sales-agents/create-sales-agents.component';
import { EditSalesAgentComponent } from './application/sales-dash-section/edit-sales-agent/edit-sales-agent.component';
import { AgroWorldCentersComponent } from './application/collection-hub-section/agro-world-centers/agro-world-centers.component';
import { ViewCenterPriceComponent } from './application/collection-hub-section/view-center-price/view-center-price.component';
import { PreviewSalesAgentsComponent } from './application/sales-dash-section/preview-sales-agents/preview-sales-agents.component';
import { PreviewCollectionCenterComponent } from './application/collection-hub-section/preview-collection-center/preview-collection-center.component';
import { ViewOrdersComponent } from './application/sales-dash-section/view-orders/view-orders.component';
import { ViewSalesDashComplaintsComponent } from './application/sales-dash-section/view-sales-dash-complaints/view-sales-dash-complaints.component';
import { ViewSelectedSalesDashComplainComponent } from './application/sales-dash-section/view-selected-sales-dash-complain/view-selected-sales-dash-complain.component';
import { PurchaseReportComponent } from './application/report-section/purchase-report/purchase-report.component';
import { ViewPackageListComponent } from './application/marketplace/view-package-list/view-package-list.component';
import { MarketEditPackagesComponent } from './application/marketplace/market-edit-packages/market-edit-packages.component';
import { ViewPackageDetailsComponent } from './application/marketplace/view-package-details/view-package-details.component';
import { CollectionReportComponent } from './application/report-section/collection-report/collection-report.component';
import { ProcurementComponent } from './application/procurement-section/procurement/procurement.component';
import { DispatchComponent } from './application/dispatch-section/dispatch/dispatch.component';
import { RecievedOrdersComponent } from './application/procurement-section/recieved-orders/recieved-orders.component';
import { SalesdashOrdersComponent } from './application/dispatch-section/salesdash-orders/salesdash-orders.component';
import { BannerListComponent } from './application/marketplace/banner-list/banner-list.component';
import { DistributionHubDashboardComponent } from './application/distribution-hub/distribution-hub-dashboard/distribution-hub-dashboard.component';
import { DistributionhubComponent } from './application/distribution-hub/distributionhub/distributionhub.component';
import { ViewProductTypesComponent } from './application/marketplace/view-product-types/view-product-types.component';
import { AddDestributionCenterComponent } from './application/marketplace/add-destribution-center/add-destribution-center.component';
import { AddProductTypesComponent } from './application/marketplace/add-product-types/add-product-types.component';
import { ViewDistributionCenterComponent } from './application/distribution-hub/view-distribution-center/view-distribution-center.component';
import { ViewCompaniesComponent } from './application/distribution-hub/view-companies/view-companies.component';
import { SubsriptionComponent } from './application/marketplace/subsription/subsription.component';
import { DistributionViewCompanyComponent } from './application/distribution-hub/distribution-view-company/distribution-view-company.component';
import { AddDistributionOfficerComponent } from './application/distribution-hub/add-distribution-officer/add-distribution-officer.component';
import { EditProductTypesComponent } from './application/marketplace/edit-product-types/edit-product-types.component';
import { ViewRetailOrdersComponent } from './application/marketplace/view-retail-orders/view-retail-orders.component';
import { ViewDeliveryChargesComponent } from './application/marketplace/view-delivery-charges/view-delivery-charges.component';
import { UploadDeliveryChargesComponent } from './application/marketplace/upload-delivery-charges/upload-delivery-charges.component';
import { EditDistributionOfficerComponent } from './application/distribution-hub/edit-distribution-officer/edit-distribution-officer.component';
import { DefinePackagesComponent } from './application/procurement-section/define-packages/define-packages.component';
import { RetailComplaintsComponent } from './application/Complaints/retail-complaints/retail-complaints.component';
import { SelectedRetailComplaintsComponent } from './application/Complaints/selected-retail-complaints/selected-retail-complaints.component';
import { TodoDefinePremadePackagesComponent } from './application/procurement-section/todo-define-premade-packages/todo-define-premade-packages.component';
import { PackageItemViewComponent } from './application/dispatch-section/package-item-view/package-item-view.component';
import { AdditionalItemsComponent } from './application/dispatch-section/additional-items/additional-items.component';
import { CompletedDefinePackageComponent } from './application/procurement-section/completed-define-package/completed-define-package.component';
import { EditCompleatedDefinePremadePackagesComponent } from './application/procurement-section/edit-compleated-define-premade-packages/edit-compleated-define-premade-packages.component';
import { ViewDispatchOrdersComponent } from './application/procurement-section/view-dispatch-orders/view-dispatch-orders.component';
import { CustomAdditionalItemsComponent } from './application/dispatch-section/custom-additional-items/custom-additional-items.component';
import { ViewRetailCustomeresComponent } from './application/marketplace/view-retail-customeres/view-retail-customeres.component';
import { DefinePackageViewComponent } from './application/marketplace/define-package-view/define-package-view.component';
import { ViewPolygonCentersComponent } from './application/distribution-hub/view-polygon-centers/view-polygon-centers.component';
import { ViewDestributionCenterComponent } from './application/marketplace/view-destribution-center/view-destribution-center.component';
import { EditDistributionCentreComponent } from './application/distribution-hub/edit-distribution-centre/edit-distribution-centre.component';
import { ViewWholesaleCustomersComponent } from './application/marketplace/view-wholesale-customers/view-wholesale-customers.component';
import { ViewCustomerOrdersComponent } from './application/marketplace/view-customer-orders/view-customer-orders.component';
import { WholesaleComplaintsComponent } from './application/Complaints/wholesale-complaints/wholesale-complaints.component';
import { W } from '@angular/cdk/keycodes';
import { EditCoupenComponent } from './application/marketplace/edit-coupen/edit-coupen.component';
import { ViewWholwsaleOrdersComponent } from './application/marketplace/view-wholwsale-orders/view-wholwsale-orders.component';
import { SelectedwholesaleComplaintsComponent } from './application/Complaints/selected-wholesale-complaints/selected-wholesale-complaints.component';
import { CustomerOrdersComponent } from './application/sales-dash-section/customer-orders/customer-orders.component';
import { ViewHeadPortalComponent } from './application/distribution-hub/view-head-portal/view-head-portal.component';
import { ViewCurrentCenterTargetComponent } from './application/collection-hub-section/view-current-center-target/view-current-center-target.component';
import { ViewCenterHeadComponent } from './application/collection-hub-section/view-center-head/view-center-head.component';
import { ViewPackageHistoryComponent } from './application/marketplace/view-package-history/view-package-history.component';
import { TestingComponent } from './application/collection-hub-section/testing/testing.component';
import { CenterCollectionExpenceComponent } from './application/collection-hub-section/center-collection-expence/center-collection-expence.component';
import { DispatchMarketplaceComponent } from './application/dispatch-section/market-place-dispatch/dispatch-marketplace/dispatch-marketplace.component';
import { ViewPremadePackagesComponent } from './application/dispatch-section/market-place-dispatch/view-premade-packages/view-premade-packages.component';
import { DispachPackagesComponent } from './application/dispatch-section/dispatch-items/dispach-packages/dispach-packages.component';
import { DispatchAdditionalItemsComponent } from './application/dispatch-section/dispatch-items/dispatch-additional-items/dispatch-additional-items.component';
import { AssignCitiesComponent } from './application/distribution-hub/assign-cities/assign-cities.component';
import { MainDashboardLayoutComponent } from './application/distribution-hub/polygon-centers-dashboard/main-dashboard-layout/main-dashboard-layout.component';
import { UpdateDistributionOfficerComponent } from './application/steckholders-section/update-distribution-officer/update-distribution-officer.component';
import { ViewDistributionOfficerComponent } from './application/steckholders-section/view-distribution-officer/view-distribution-officer.component';
import { CreateDistributionOfficerComponent } from './application/steckholders-section/create-distribution-officer/create-distribution-officer.component';
import { SelectedOfficerTargetComponent } from './application/distribution-hub/polygon-centers-dashboard/selected-officer-target/selected-officer-target.component';
import { ViewFarmerStaffComponent } from './application/steckholders-section/view-farmer-staff/view-farmer-staff.component';
import { ViewExpencesFarmerReportComponent } from './application/collection-hub-section/view-expences-farmer-report/view-expences-farmer-report.component';
import { ViewFarmOwnerComponent } from './application/steckholders-section/view-farm-owner/view-farm-owner.component';
import { EditUserStaffComponent } from './application/steckholders-section/edit-user-staff/edit-user-staff.component';
import { FarmerFarmsComponent } from './application/plant-care-app/farmer-farms/farmer-farms.component';
import { FarmersFarmsFixedAssetsBuildingComponent } from './application/plant-care-app/farmers-farms-fixed-assets-building/farmers-farms-fixed-assets-building.component';
import { FarmerListFarmersFarmsComponent } from './application/plant-care-app/farmer-list-farmers-farms/farmer-list-farmers-farms.component';
import { FarmersFarmsFixedAssetsLandComponent } from './application/plant-care-app/farmers-farms-fixed-assets-lands/farmers-farms-fixed-assets-lands.component';
import { FinanceDashboardComponent } from './application/finance/finance-dashboard/finance-dashboard.component';
import path from 'path';
import { ResetPasswordComponent } from './application/main-components/reset-password/reset-password.component';
import { GoviLinkDashbordComponent } from './application/govi-link/govi-link-dashbord/govi-link-dashbord.component';
import { GovilinkComponent } from './application/govi-link/govilink/govilink.component';
import { AddCompanyDetailsComponent } from './application/plant-care-app/add-company-details/add-company-details';
import { ViewCompanyListComponent } from './application/plant-care-app/view-company-list/view-company-list.component';
import { AddServicesComponent } from './application/govi-link/add-services/add-services.component';
import { EditServicesComponent } from './application/govi-link/edit-services/edit-services.component';
import { EditCompanyDetailsComponent } from './application/plant-care-app/edit-company-details/edit-company-details';
import { ViewCompanyDetailsComponent } from './application/plant-care-app/view-company-details/view-company-details';
import { ViewFieldInspectorsComponent } from './application/steckholders-section/view-field-inspectors/view-field-inspectors';
import { ViewServicesListComponent } from './application/govi-link/view-services-list/view-services-list.component';
import { AddCertificateDetailsComponent } from './application/plant-care-app/add-certificate/add-certificate-details';
import { AddFiealdOfficerComponent } from './application/steckholders-section/add-fieald-officer/add-fieald-officer.component';
import { AddQuestionnaireDetailsComponent } from './application/plant-care-app/add-questionnaire/add-questionnaire-details';
import { FieldOfficerProfileComponent } from './application/steckholders-section/field-officer-profile/field-officer-profile.component';
import { ViewAllCertificatesComponent } from './application/plant-care-app/view-all-certificates/view-all-certificates.component';
import { EditQuestionnaireDetailsComponent } from './application/plant-care-app/edit-questionnaire/edit-questionnaire-details';
import { EditFiealdOfficerComponent } from './application/steckholders-section/edit-fieald-officer/edit-fieald-officer.component';
import { EditCertificateDetailsComponent } from './application/plant-care-app/edit-certificate/edit-certificate-details';
import { ViewCertificateDetailsComponent } from './application/plant-care-app/view-certificate/view-certificate-details';
import { ViewGoviLinkJobsComponent } from './application/govi-link/view-govi-link-jobs/view-govi-link-jobs';
import { AddFarmerClustersComponent } from './application/plant-care-app/add-farmer-clusters/add-farmer-clusters.component';
import { ViewAllDisributionComplainComponent } from './application/Complaints/distribution-complain/view-all-disribution-complain/view-all-disribution-complain.component';
import { ViewEachDistributedComplainComponent } from './application/Complaints/distribution-complain/view-each-distributed-complain/view-each-distributed-complain.component';
import { FinanceActionComponent } from './application/finance/finance-action/finance-action.component';
import { GovicarePackagesMainComponent } from './application/finance/govicare-packages/govicare-packages-main/govicare-packages-main.component';
import { ViewFarmerClustersComponent } from './application/plant-care-app/view-farmer-clusters/view-farmer-clusters.component';
import { ViewClusterUsersComponent } from './application/plant-care-app/view-cluster-users/view-cluster-users.component';
import { EditFarmerClusterComponent } from './application/plant-care-app/edit-farmer-cluster/edit-farmer-cluster.component';
import { ViewAllPackagePaymentsComponent } from './application/finance/view-all-package-payments/view-all-package-payments.component';
import { GovilinkServicesDashboardComponent } from './application/finance/govilink-services-dashboard/govilink-services-dashboard.component';
import { GovicareCertificationMainComponent } from './application/finance/govicare-certification-dashboard/govicare-certification-main/govicare-certification-main.component';
import { ViewAllCertificatePaymentsComponent } from './application/finance/govicare-certification-dashboard/view-all-certificate-payments/view-all-certificate-payments.component';
import { CommissionRangeComponent } from './application/finance/commission-range/commission-range.component';
import { ViewAllServicePaymentsComponent } from './application/finance/view-all-service-payments/view-all-service-payments.component';
import { ViewCentreRequirementComponent } from './application/procurement-section/view-centre-requirement/view-centre-requirement.component';
import { ViewJobHistoryComponent } from './application/govi-link/view-job-history/view-job-history.component';
import { IndividualFarmersAuditsComponent } from './application/plant-care-app/individual-farmers-audits/individual-farmers-audits.component';
import { FarmersClustersAuditsComponent } from './application/plant-care-app/farmers-clusters-audits/farmers-clusters-audits.component';
import { FarmerPaymentsComponent } from './application/finance/farmer-payments/farmer-payments.component';
import { FiealdOfficerComplaintsComponent } from './application/Complaints/fieald-officer-complaints/fieald-officer-complaints.component';
import { GoviLinkViewComplaintComponent } from './application/Complaints/govi-link-view-complaint/govi-link-view-complaint.component';
import { PaymentHistoryAddNewComponent } from './application/finance/payment-history-add-new/payment-history-add-new.component';
import { PaymentHistoryUpdateComponent } from './application/finance/payment-history-update/payment-history-update.component';
import { ViewAllPaymentHistoryComponent } from './application/finance/view-all-payment-history/view-all-payment-history.component';
import { FinanceActionMainComponent } from './application/finance/finance-action-main/finance-action-main.component';
import { InvestmentRequestsComponent } from './application/finance/investment-requests/investment-requests.component';
import { ViewAllGovicareRequestsComponent } from './application/finance/view-all-govicare-requests/view-all-govicare-requests.component';
import { GovicapitalFinanceComponent } from './application/finance/govicapital-finance/govicapital-finance.component';
import { ProjectInvestmentsComponent } from './application/finance/project-investments/project-investments.component';
import { ProjectInvestmentsTransactionsComponent } from './application/finance/project-investments-transactions/project-investments-transactions.component';
import { PublishedProjectsComponent } from './application/finance/published-projects/published-projects.component';
import { ViewAllApprovedGovicareRequestsComponent } from './application/finance/view-all-approved-govicare-requests/view-all-approved-govicare-requests.component';
import { AgentsCommissionComponent } from './application/finance/agents-commission/agents-commission.component';
import { DistributionhubTransportActionComponent } from './application/distribution-hub/distributionhub-transport-action/distributionhub-transport-action.component';
import { TransportReasonsToReturnComponent } from './application/distribution-hub/transport-reasons-to-return/transport-reasons-to-return.component';
import { ViewDriverComponent } from './application/steckholders-section/view-driver/view-driver.component';
import { PreviewDriverComponent } from './application/steckholders-section/preview-driver/preview-driver.component';
import { TodaysDeliveriesComponent } from './application/distribution-hub/today-deliveries/todays-deliveries/todays-deliveries.component';
import { TransportReasonsToHoldComponent } from './application/distribution-hub/transport-reasons-to-hold/transport-reasons-to-hold.component';
import { DriverComplainComponent } from './application/Complaints/driver-complain/driver-complain.component';
import { ViewDriverComplaintsComponent } from './application/Complaints/view-driver-complaints/view-driver-complaints.component';
import { DistributionViewCustomerOrdersComponent } from './application/distribution-hub/distribution-view-customer-orders/distribution-view-customer-orders.component';
import { AuditPersonalInfoComponent } from './application/finance/govi-capital-inspection/audit-personal-info/audit-personal-info.component';
import { ViewAllAuditedGovicareRequestsComponent } from './application/finance/view-all-audited-govicare-requests/view-all-audited-govicare-requests.component';
import { ViewVehiclesComponent } from './application/distribution-hub/view-vehicles/view-vehicles.component';
import { RecievedReturnsComponent } from './application/distribution-hub/recieved-returns/recieved-returns.component';
import { DriversAndVehiclesComponent } from './application/distribution-hub/polygon-centers-dashboard/drivers-and-vehicles/drivers-and-vehicles.component';
import { PikupOderRecordsMainComponent } from './application/distribution-hub/polygon-centers-dashboard/pickup-orders-records/pikup-oder-records-main/pikup-oder-records-main.component';
import { OrderPackingProgressDashboardComponent } from './application/distribution-hub/polygon-centers-dashboard/order-packing-progress-dashboard/order-packing-progress-dashboard.component';
import { OfficerAndTargetDashboardComponent } from './application/distribution-hub/polygon-centers-dashboard/officer-and-target-dashboard/officer-and-target-dashboard.component';
import { ReceivedCashTodayComponent } from './application/distribution-hub/polygon-centers-dashboard/received-cash-today/received-cash-today.component';
import { CenterHomeDeliveryOrdersComponent } from './application/distribution-hub/polygon-centers-dashboard/center-home-delivery-orders/center-home-delivery-orders.component';
import { ViewGoviLinkJobsFarmerAuditResponseComponent } from './application/govi-link/view-govi-link-jobs-farmer-audit-response/view-govi-link-jobs-farmer-audit-response.component';
import { GoviLinkJobsServiceRequestResponseComponent } from './application/govi-link/govi-link-jobs-service-request-response/govi-link-jobs-service-request-response.component';
import { ViewJobHistoryFarmerClusterAuditResponseComponent } from './application/govi-link/view-job-history-farmer-cluster-audit-response/view-job-history-farmer-cluster-audit-response.component';
import { ViewPikupCashRevenueComponent } from './application/distribution-hub/polygon-centers-dashboard/view-pikup-cash-revenue/view-pikup-cash-revenue.component';
import { ViewDeliveryRevenueComponent } from './application/distribution-hub/polygon-centers-dashboard/view-delivery-revenue/view-delivery-revenue.component';
import { ViewFarmerPensionUnder5YearsComponent } from './application/finance/view-farmer-pension-under-5-years/view-farmer-pension-under-5-years.component';
import { PensionRequestsComponent } from './application/finance/pension-requests/pension-requests.component';
import { CultivationHistoryComponent } from './application/finance/cultivation-history/cultivation-history.component';
import { ViewFarmerPension5YearsPlusComponent } from './application/finance/view-farmer-pension-5-years-plus/view-farmer-pension-5-years-plus.component';
import { PensionRequestsViewDocumentsComponent } from './application/finance/pension-requests-view-documents/pension-requests-view-documents.component';
import { CallCenterDashboardComponent } from './application/call-centers/call-center-dashboard/call-center-dashboard.component';
import { CallCenterActionComponent } from './application/call-centers/action/call-center-action/call-center-action.component';
import { CallCenterComponentComponent } from './application/call-centers/action/call-center-component/call-center-component.component';
import { AllCallLogsComponent } from './application/call-centers/all-call-logs/all-call-logs.component';
import { IvrLiveCallListComponent } from './application/call-centers/ivr-live-call-list/ivr-live-call-list.component';
import { ViewGovicapitalUsersComponent } from './application/steckholders-section/steckholders/view-govicapital-users/view-govicapital-users.component';
import { ViewGovishopSupliersComponent } from './application/steckholders-section/steckholders/view-govishop-supliers/view-govishop-supliers.component';
import { ViewGoviShopSuppliersComponent } from './application/steckholders-section/view-govi-shop-suppliers/view-govi-shop-suppliers.component';
import { GoviShopViewActionComponent } from './application/finance/govi-shop-view-action/govi-shop-view-action.component';
import { GoviShopViewDocumentComponent } from './application/finance/govi-shop-view-document/govi-shop-view-document.component';
import { GoviShopViewSuppliersComponent } from './application/finance/govi-shop-view-suppliers/govi-shop-view-suppliers.component';
import { GoviShopFinanceComponent } from './application/finance/govi-shop-finance/govi-shop-finance.component';
import { CreateGoviShopSupplierComponent } from './application/steckholders-section/steckholders/create-govi-shop-supplier/create-govi-shop-supplier.component';
import { GovishopDashbordComponent } from './application/govi-shop/govishop-dashbord/govishop-dashbord.component';
import { GovishopActionComponent } from './application/govi-shop/govishop-action/govishop-action.component';
import { GovishopViewShopsComponent } from './application/finance/govishop-view-shops/govishop-view-shops.component';
import { UpdateGoviShopUserComponent } from './application/steckholders-section/steckholders/update-govi-shop-user/update-govi-shop-user.component';
import { UpdateGoviShopComponent } from './application/finance/update-govi-shop/update-govi-shop.component';
import { GoviShopPreviewShopComponent } from './application/finance/govi-shop-preview-shop/govi-shop-preview-shop.component';
import { GovishopUsersComponent } from './application/steckholders-section/steckholders/govishop-users/govishop-users.component';
import { GoviShopPosUserEditComponent } from './application/finance/govi-shop-pos-user-edit/govi-shop-pos-user-edit.component';
import { AllDeletedSuppliersComponent } from './application/govi-shop/all-deleted-suppliers/all-deleted-suppliers.component';
import { ViewAllShopsComponent } from './application/govi-shop/view-all-shops/view-all-shops.component';
import { ViewBranchDetailsComponent } from './application/govi-shop/view-branch-details/view-branch-details.component';
import { ViewBranchesPerShopComponent } from './application/govi-shop/view-branches-per-shop/view-branches-per-shop.component';
import { ViewBranchProductsComponent } from './application/govi-shop/view-branch-products/view-branch-products.component';
import { EditBranchComponent } from './application/govi-shop/edit-branch/edit-branch.component';
import { ViewDeleteShopsComponent } from './application/govi-shop/view-delete-shops/view-delete-shops.component';
import { ViewCropVarietyComponent } from './application/plant-care-app/view-crop-variety/view-crop-variety.component';
import { ViewCropGroupDetailsComponent } from './application/plant-care-app/view-crop-group-details/view-crop-group-details.component';
import { GoviTransViewTransactionsComponent } from './application/finance/govi-trans-view-transactions/govi-trans-view-transactions.component';
import { TransactionAmountComponent } from './application/finance/transaction-amount/transaction-amount.component';
import { GoviTransFinanceComponent } from './application/finance/govi-trans-finance/govi-trans-finance/govi-trans-finance.component';
import { ViewDriverCategoriesComponent } from './application/finance/govi-trans-finance/view-driver-categories/view-driver-categories.component';
import { AddEditDriverCategoryComponent } from './application/finance/govi-trans-finance/add-edit-driver-category/add-edit-driver-category.component';
import { ViewTransactionDocumentComponent } from './application/finance/govi-trans-finance/view-transaction-document/view-transaction-document.component';
import { ShortageTodayComponent } from './application/procurement-section/shortage/shortage-today/shortage-today.component';
import { ShortageAssignComponent } from './application/procurement-section/shortage/shortage-assign/shortage-assign.component';
import { ProcurementShortageHistoryComponent } from './application/procurement-section/shortage/procurement-shortage-history/procurement-shortage-history.component';
import { ShortageFinalizationTodayComponent } from './application/procurement-section/shortage/shortage-finalization-today/shortage-finalization-today.component';
import { DistributionFinanceComponent } from './application/finance/distribution-finance-acion/distribution-finance/distribution-finance.component';
import { ViewSubmissionsComponent } from './application/finance/distribution-finance-acion/view-submissions/view-submissions.component';
import { ViewTransactionsComponent } from './application/finance/distribution-finance-acion/view-transactions/view-transactions.component';
import { ViewSubmissionDocumentComponent } from './application/finance/distribution-finance-acion/view-submission-document/view-submission-document.component';
import { TestComponentComponent } from './application/steckholders-section/test-component/test-component.component';
import { ViewTransactionAllOrdersComponent } from './application/finance/distribution-finance-acion/view-transaction-all-orders/view-transaction-all-orders.component';
import { ViewCopTransactionsDocumentComponent } from './application/finance/distribution-finance-acion/view-cop-transactions-document/view-cop-transactions-document.component';
import { SalesComponent } from './application/finance/sales/sales/sales.component';
import { CompletedViewAllOdersComponent } from './application/finance/sales/completed-view-all-oders/completed-view-all-oders.component';
import { DailyPackingTargetComponent } from './application/procurement-section/daily-packing-target/daily-packing-target.component';
import { ProcumentProductMismatchTodayComponent } from './application/procurement-section/procument-product-mismatch-today/procument-product-mismatch-today.component';
import { PendingProductMismatchTodayComponent } from './application/procurement-section/pending-product-mismatch-today/pending-product-mismatch-today.component';
import { IvrCallSummaryComponent } from './application/call-centers/action/ivr-call-summary/ivr-call-summary.component';
import { AddNewContainerComponent } from './application/procurement-section/add-new-container/add-new-container.component';
import { ManageContainerSizesComponent } from './application/procurement-section/manage-container-sizes/manage-container-sizes.component';
import { BuyerApprovalsComponent } from './application/sales-dash-section/buyer-approvals/buyer-approvals.component';
import { TotalBuyerValueComponent } from './application/sales-dash-section/total-buyer-value/total-buyer-value.component';
import { WholesaleBuyerViewDocumentComponent } from './application/sales-dash-section/wholesale-buyer-view-document/wholesale-buyer-view-document.component';
import { SalesAgentRatingsComponent } from './application/sales-dash-section/sales-agent-ratings/sales-agent-ratings.component';
import { OnboardWBuyersComponent } from './application/sales-dash-section/onboard-w-buyers/onboard-w-buyers.component';
import { UploadProductsListPricesComponent } from './application/marketplace/upload-products-list-prices/upload-products-list-prices.component';
import { ViewReviewDriversComponent } from './application/steckholders-section/review-drivers/view-review-drivers/view-review-drivers.component';
import { SrDriverReviewComponent } from './application/steckholders-section/review-drivers/sr-driver-review/sr-driver-review.component';
import { ViewAllOrdersComponent } from './application/procurement-section/view-all-orders/view-all-orders.component';
import { RecurringSubscriptionOrdersComponent } from './application/procurement-section/recurring-subscription-orders/recurring-subscription-orders.component';
import { RecurringPlanOrdersComponent } from './application/procurement-section/recurring-plan-orders/recurring-plan-orders.component';
import { EndCollectionShiftCenterComponent } from './application/procurement-section/shortage/end-collection-shift-center/end-collection-shift-center.component';
import { ViewAddonPackageListComponent } from './application/marketplace/view-addon-package-list/view-addon-package-list.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  { path: 'login', component: LoginComponent },
  { path: 'test', component: TestComponentComponent },

  { path: 'status-451', component: Status451Component },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password/:token', component: ResetPasswordComponent },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      {
        path: 'admin-users/edit-admin-me-user',
        component: EditAdminMeUserComponent,
        canActivate: [AuthGuard],
      },

      {
        path: 'plant-care',
        children: [
          {
            path: 'dashboard',
            component: PlatCareDashbordComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: PlantcareComponent,
              },
              {
                path: 'create-news',
                component: CreateNewsComponent,
                canActivate: [PermissionGuard],
                data: { permission: ['Create a news', 'Manage content'] },
              },
              {
                path: 'manage-content',
                component: ManageContentComponent,
              },
              {
                path: 'create-market-price',
                component: CreateMarketPriceComponent,
              },
              {
                path: 'manage-market-price',
                component: ManageMarketPriceComponent,
              },
              {
                path: 'create-crop-calender',
                component: CreateCropCalenderComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Create crop calendar' },
              },
              {
                path: 'edit-crop-calender',
                component: CreateCropCalenderComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit crop calendar' },
              },
              {
                path: 'view-crop-calender',
                component: ViewCropCalanderComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View crop calendar' },
              },
              {
                path: 'view-crop-task/:cropId',
                component: ViewCropTaskComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View crop calendar task' },
              },

              {
                path: 'edit-crop-task/:id',
                component: EditTaskComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit task' },
              },
              {
                path: 'public-forum',
                component: PublicForumComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View post list of the public forum' },
              },
              {
                path: 'ongoing-cultivation',
                component: OngoingCultivationComponent,
                canActivate: [PermissionGuard],
                data: {
                  permission: 'View users that enroll with crop calendars',
                },
              },
              {
                path: 'farmers-farm',
                component: FarmerFarmsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View ongoing cultivation farms' },
              },
              {
                path: 'view-crop-task-by-user',
                component: SlaveCropCalendarComponent,
                canActivate: [PermissionGuard],
                data: {
                  permission: ['View ongoing cultivation farm cultivation'],
                },
              },
              {
                path: 'view-crop-task-by-user/user-task-list/edit-user-task',
                component: UserTaskEditComponent,
              },
              {
                path: 'view-crop-task-by-user/user-task-list',
                component: UserCropCalendarComponent,
                canActivate: [PermissionGuard],
                data: {
                  permission: 'View each farmer’s crop calendar task list',
                },
              },

              {
                path: 'report-farmer-list',
                component: ReportsFarmerListComponent,
              },
              {
                path: 'Farmers-farms-list',
                component: FarmerListFarmersFarmsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View farms assets' },
              },
              {
                path: 'report-farmer-current-assert/:userId/:name/:farmId/:farmName',
                component: ReportCurrentAssertsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View farms current assets' },
              },
              {
                path: 'current-assets-view',
                component: CurrentAssetsViewComponent,
              },
              {
                path: 'report-farmer-current-assert/record-view',
                component: CurrentAssetRecordComponent,
              },
              {
                path: 'assets/fixed-asset-category',
                component: FixedAssetCategoryComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View farms fixed assets' },
              },
              {
                path: 'assets/fixed-asset-category/building-fixed-asset',
                component: BuildingFixedAssetComponent,
              },
              {
                path: 'assets/fixed-asset-category/land-fixed-asset',
                component: LandFixedAssetComponent,
              },
              {
                path: 'assets/fixed-asset-category/machinary&tools-fixed-asset',
                component: MachToolsFixeedAssetsComponent,
              },
              {
                path: 'assets/fixed-asset-category/building-fixed-asset/details',
                component: FarmersFarmsFixedAssetsBuildingComponent,
              },
              {
                path: 'assets/fixed-asset-category/land-fixed-asset/details',
                component: FarmersFarmsFixedAssetsLandComponent,
              },
              {
                path: 'add-new-crop-task/:cropId/:indexId/:userId/:onCulscropID ',
                component: AddNewCropCalanderTaskComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add new task' },
              },
              {
                path: 'add-block-words',
                component: AddBlockWordsComponent,
              },
              {
                path: 'create-crop-group',
                component: CreateCropGroupComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Create crop group' },
              },
              {
                path: 'edit-crop-group',
                component: CreateCropGroupComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit crop group' },
              },
              {
                path: 'view-crop-group-details',
                component: ViewCropGroupDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit crop group' },
              },

              {
                path: 'view-crop-group',
                component: ViewCropGroupComponent,
              },
              {
                path: 'create-crop-variety',
                component: CreateVarietyComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add varieties' },
              },
              {
                path: 'edit-crop-variety',
                component: CreateVarietyComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit varieties' },
              },
              {
                path: 'view-crop-variety',
                component: ViewVarietyComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View varieties of each group' },
              },
              {
                path: 'opt-out-feedbacks',
                children: [
                  {
                    path: '',
                    component: OptOutFeedbacksComponent,
                  },
                  {
                    path: 'create-feedback',
                    component: CreateFeedbackComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Manage Opt-Out feedback list' },
                  },
                ],
              },
              {
                path: 'add-company-details',
                component: AddCompanyDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add certificate company' },
              },
              {
                path: 'add-certificate-details',
                component: AddCertificateDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add certificate' },
              },
              {
                path: 'view-certificate-details/:certificateId',
                component: ViewCertificateDetailsComponent,
              },
              {
                path: 'edit-certificate-details/:certificateId',
                component: EditCertificateDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit certificate' },
              },
              {
                path: 'add-questionnaire-details/:certificateId',
                component: AddQuestionnaireDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View all questionnaire' },
              },
              {
                path: 'edit-questionnaire-details/:certificateId',
                component: EditQuestionnaireDetailsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View all questionnaire' },
              },
              {
                path: 'edit-company-details/:id',
                component: EditCompanyDetailsComponent,
              },
              {
                path: 'view-company-details/:id',
                component: ViewCompanyDetailsComponent,
              },
              {
                path: 'view-company-list',
                component: ViewCompanyListComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View certificate company' },
              },
              {
                path: 'view-certificate-list',
                component: ViewAllCertificatesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View certificate' },
              },
              {
                path: 'add-farmer-clusters',
                component: AddFarmerClustersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add farmer clusters' },
              },
              {
                path: 'view-farmer-clusters',
                component: ViewFarmerClustersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Manage farmer clusters' },
              },
              {
                path: 'view-cluster-users/:clusterId',
                component: ViewClusterUsersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View cluster member' },
              },
              {
                path: 'edit-farmer-cluster/:clusterId',
                component: EditFarmerClusterComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit farmer clusters' },
              },
              {
                path: 'individual-farmers-list',
                component: IndividualFarmersAuditsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View audit individual farmers' },
              },
              {
                path: 'farmers-clusters-list',
                component: FarmersClustersAuditsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View audit farm cluster' },
              },
              {
                path: 'view-a-crop-variety',
                canActivate: [PermissionGuard],
                component: ViewCropVarietyComponent,
              },
            ],
          },
        ],
      },

      {
        path: 'finance',
        children: [
          { path: 'dashboard', component: FinanceDashboardComponent },
          {
            path: 'action',
            children: [
              { path: '', component: FinanceActionMainComponent },
              {
                path: 'govicare-finance',
                component: FinanceActionComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'GoViCare Finance' },
              },
              {
                path: 'govicare-packages',
                component: GovicarePackagesMainComponent,
              },
              {
                path: 'view-all-package-payments',
                component: ViewAllPackagePaymentsComponent,
              },

              {
                path: 'govilink-services-dashboard',
                component: GovilinkServicesDashboardComponent,
              },
              {
                path: 'govicare-certifications-dashboard',
                component: GovicareCertificationMainComponent,
              },
              {
                path: 'view-all-certificate-payments',
                component: ViewAllCertificatePaymentsComponent,
              },
              {
                path: 'commission-range',
                component: CommissionRangeComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Commission Range' },
              },
              {
                path: 'view-all-service-payments',
                component: ViewAllServicePaymentsComponent,
              },
              {
                path: 'farmer-payments',
                component: FarmerPaymentsComponent,
              },
              {
                path: 'add-new-payment',
                component: PaymentHistoryAddNewComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add payment history' },
              },
              {
                path: 'update-payment/:id',
                component: PaymentHistoryUpdateComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit payment history' },
              },
              {
                path: 'viewAll-payments',
                component: ViewAllPaymentHistoryComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Finance Payment History' },
              },
              {
                path: 'finance-sales',
                children: [
                  {
                    path: 'sales',
                    component: SalesComponent,
                  },
                  {
                    path: 'view-all-orders',
                    component: CompletedViewAllOdersComponent,
                  },
                ],
              },
              {
                path: 'finance-govicapital',
                children: [
                  {
                    path: 'ivesment-requests',
                    component: InvestmentRequestsComponent,
                  },
                  {
                    path: 'viewAll-Govicare-requests',
                    component: ViewAllGovicareRequestsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'GoViCare Request' },
                  },
                  {
                    path: 'view-Govicare-approved-requests',
                    component: ViewAllApprovedGovicareRequestsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Approved Requests' },
                  },
                  {
                    path: 'viewAll-Govicare-AuditedRequests',
                    component: ViewAllAuditedGovicareRequestsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Audited Request' },
                  },
                  {
                    path: 'reject-requests',
                    component: GovicapitalFinanceComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'GoViCare Reject Request' },
                  },
                  {
                    path: 'project-investments',
                    component: ProjectInvestmentsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Project Investments' },
                  },
                  {
                    path: 'project-investments-transactions/:id',
                    component: ProjectInvestmentsTransactionsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'View each investment transaction' },
                  },
                  {
                    path: 'published-projects',
                    component: PublishedProjectsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'GoViCare Publish Request' },
                  },
                  {
                    path: 'viewAll-Govicare-AuditedRequests/audit-personal-infor/:requestId',
                    component: AuditPersonalInfoComponent,
                  },

                  {
                    path: 'view-Govicare-approved-requests/audit-personal-infor/:requestId',
                    component: AuditPersonalInfoComponent,
                  },
                  {
                    //for edit define shares
                    path: 'view-Govicare-approved-requests/edit-audit-personal-infor/:requestId',
                    component: AuditPersonalInfoComponent,
                  },
                  {
                    //for approve define shares
                    path: 'view-Govicare-approved-requests/approve-audit-personal-infor/:requestId',
                    component: AuditPersonalInfoComponent,
                  },

                  {
                    path: 'reject-requests/audit-personal-infor/:requestId',
                    component: AuditPersonalInfoComponent,
                  },
                ],
              },
              {
                path: 'pension-requests',
                component: PensionRequestsComponent,
              },
              {
                path: 'cultivation-history/:id',
                component: CultivationHistoryComponent,
              },
              {
                path: 'agents-commission',
                component: AgentsCommissionComponent,
              },
              {
                path: 'pension-requests-view-documents/:id',
                component: PensionRequestsViewDocumentsComponent,
              },
              {
                path: 'farmer-pension-under-5-years',
                component: ViewFarmerPensionUnder5YearsComponent,
              },
              {
                path: 'farmer-pension-5-years-plus',
                component: ViewFarmerPension5YearsPlusComponent,
              },

              {
                path: 'finance-govishop',
                children: [
                  {
                    path: '',
                    component: GoviShopFinanceComponent,
                  },
                  {
                    path: 'view-action',
                    component: GoviShopViewActionComponent,
                  },
                  {
                    path: 'view-all-suppliers',
                    component: GoviShopViewSuppliersComponent,
                  },
                  {
                    path: 'view-documents/:id',
                    component: GoviShopViewDocumentComponent,
                  },
                ],
              },
              {
                path: 'govi-trans-finance',
                children: [
                  { path: '', component: GoviTransFinanceComponent },
                  {
                    path: 'view-driver-categories',
                    component: ViewDriverCategoriesComponent,
                  },
                  {
                    path: 'add-driver-category',
                    component: AddEditDriverCategoryComponent,
                  },
                  {
                    path: 'edit-driver-category/:id',
                    component: AddEditDriverCategoryComponent,
                  },
                  {
                    path: 'view-transactions',
                    component: GoviTransViewTransactionsComponent,
                  },
                  {
                    path: 'view-transactions/amount/:id',
                    component: TransactionAmountComponent,
                  },
                  {
                    path: 'view-transactions/document/:id',
                    component: ViewTransactionDocumentComponent,
                  },
                ],
              },
              {
                path: 'distribution-finance',
                children: [
                  {
                    path: '',
                    component: DistributionFinanceComponent,
                  },
                  {
                    path: 'view-submissions',
                    component: ViewSubmissionsComponent,
                  },
                  {
                    path: 'view-transactions',
                    component: ViewTransactionsComponent,
                  },
                  {
                    path: 'view-submissions-document/:id',
                    component: ViewSubmissionDocumentComponent,
                  },
                  {
                    path: 'view-transactions-all-orders/:id',
                    component: ViewTransactionAllOrdersComponent,
                  },
                  {
                    path: 'view-cop-transactions-document/:id',
                    component: ViewCopTransactionsDocumentComponent,
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        path: 'reports',
        children: [
          {
            path: '',
            component: ReportComponent,
          },
          {
            path: 'collective-officer-report',
            component: CollectionOfficerReportComponent,
            canActivate: [PermissionGuard],
            data: {
              permission: 'View and download collection officer reports',
            },
          },
          {
            path: 'collective-officer-report/view/:id/:name/:lastName/:empId',
            component: CollectionOfficerReportViewComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Officer Daily Report' },
          },
          {
            path: 'collective-officer/district-report',
            component: CollectionofficerDistrictReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View and download district report' },
          },
          {
            path: 'payment-slip-report/:id',
            component: PaymentSlipReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Officer Farmer Report' },
          },
          {
            path: 'farmer-list-report',
            component: FarmerListReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Officer Farmer Report' },
          },
          {
            path: 'collective-officer/province-report',
            component: CollectionOfficerProvinceReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View and download province report' },
          },
          {
            path: 'collective-officer-report/monthly-report/:id',
            component: MonthlyReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Officer Monthly Report' },
          },
          {
            path: 'purchase-report',
            component: PurchaseReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View and download purchase report' },
          },
          {
            path: 'collection-report',
            component: CollectionReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View and download collection report' },
          },
        ],
      },

      {
        path: 'steckholders',
        children: [
          {
            path: 'dashboard',
            component: DashboardMainComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: SteckholdersComponent,
              },
              {
                path: 'manage-company',
                component: ManageCompanyComponent,
                // canActivate: [PermissionGuard],
                // data: { permission: 'Stakeholder collection companies' }
              },
              {
                path: 'view-companies',
                component: ViewCompaniesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Stakeholder distribution companies' },
              },
              {
                path: 'view-distribution-officers',
                children: [
                  {
                    path: '',
                    component: ViewDistributionOfficerComponent,
                    canActivate: [PermissionGuard],
                    data: {
                      permission: 'Stakeholders view distribution officer',
                    },
                  },
                  {
                    path: 'create-distribution-officer',
                    component: CreateDistributionOfficerComponent,
                  },
                  {
                    path: 'update-distribution-officer/:id',
                    component: UpdateDistributionOfficerComponent,
                  },
                ],
              },
              {
                path: 'add-fieald-officer',
                component: AddFiealdOfficerComponent,
                canActivate: [PermissionGuard],
                data: { permission: ['Add field officers'] },
              },
              {
                path: 'add-distribution-0fficer',
                component: AddDistributionOfficerComponent,
              },

              {
                path: 'farmers',
                children: [
                  {
                    path: '',
                    component: ViewPlantcareUsersComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: ['View all plant care users'] },
                  },
                  {
                    path: 'edit-plantcare-users',
                    component: EditPlantcareUsersComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: ['Manage plant care users'] },
                  },
                  {
                    path: 'create-plantcare-users',
                    component: EditPlantcareUsersComponent,
                    canActivate: [PermissionGuard],
                    data: {
                      permission: ['Onboard individual plant care user'],
                    },
                  },
                  {
                    path: 'view-plantcare-users',
                    component: EditPlantcareUsersComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: ['View individual plantcare user'] },
                  },
                  {
                    path: 'upload-farmers',
                    component: UserBulkUploadComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Bulk onboarding plant care users' },
                  },
                  {
                    path: 'view-farmer-staff/:id',
                    component: ViewFarmerStaffComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'View staff members' },
                  },
                  {
                    path: 'view-farmer-owner/:id',
                    component: ViewFarmOwnerComponent,
                  },
                  {
                    path: 'edit-user-staff/:id',
                    component: EditUserStaffComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Edit staff member' },
                  },
                ],
              },

              {
                path: 'admin',
                children: [
                  {
                    path: '',
                    component: AdminUsersComponent,
                  },
                  {
                    path: 'create-admin-user',
                    component: CreateAdminUserComponent,
                    // canActivate: [PermissionGuard],
                    // data: { permission: 'Onboard individual admin user' },
                  },
                ],
              },

              {
                path: 'sales-agents',
                children: [
                  {
                    path: '',
                    component: ViewSalesAgentsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'View sales agent' },
                  },
                  {
                    path: 'create-sales-agents',
                    component: CreateSalesAgentsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: ['Onboard sales agent'] },
                  },
                  {
                    path: 'edit-sales-agents/:id',
                    component: EditSalesAgentComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Edit sales agent' },
                  },

                  {
                    path: 'preview-sales-agents/:id',
                    component: PreviewSalesAgentsComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: ['View individual sales agent'] },
                  },
                ],
              },

              {
                path: 'collective-officer',
                // canActivate: [PermissionGuard],
                // data: {permission: 'Stakeholders collection officers'},
                children: [
                  {
                    path: '',
                    component: ViewCollectiveOfficerComponent,
                  },
                  {
                    path: 'personal',
                    component: CollectiveofficersPersonalComponent,
                    canActivate: [PermissionGuard],
                    data: {
                      permission: 'Onboard individual collection CO / CCM / DO',
                    },
                  },
                  {
                    path: 'personal-edit/:id',
                    component: CollectiveofficersEditComponent,
                    canActivate: [PermissionGuard],
                    data: {
                      permission: [
                        'Manage CO / CCM / DO',
                        'Edit Polygon Centre Officers',
                      ],
                    },
                  },
                  {
                    path: 'company',
                    component: CollectiveofficersCompanyComponent,
                  },
                  {
                    path: 'bank-details',
                    component: CollectiveofficersBankDetailsComponent,
                  },
                  {
                    path: 'collective-officer-profile/:id',
                    component: ViewCollectiveOfficerProfileComponent,
                    // canActivate: [PermissionGuard],
                    // data: {
                    //   permission: [
                    //     'View individual collection officer',
                    //     'View Polygon Centre Officer Profile',
                    //   ],
                    // },
                  },
                  {
                    path: 'view-officer-targets/:officerId',
                    component: ViewOfficerTargetComponent,
                  },
                ],
              },
              {
                path: 'govi-shop-suppliers',
                canActivate: [PermissionGuard],
                data: { permission: 'View GoViShop Suppliers' },
                children: [
                  {
                    path: '',
                    component: ViewGovishopSupliersComponent,
                  },
                  {
                    path: 'view-govi-shop-suppliers/:id',
                    component: ViewGoviShopSuppliersComponent,
                  },
                  {
                    path: 'view-all-suppliers/:id',
                    component: GoviShopViewSuppliersComponent,
                  },
                  {
                    path: 'create-govi-shop-supplier',
                    component: CreateGoviShopSupplierComponent,
                  },

                  {
                    path: 'edit-govi-shop-supplier',
                    component: UpdateGoviShopUserComponent,
                  },

                  {
                    path: 'govishop-view-shops',
                    component: GovishopViewShopsComponent,
                  },
                  {
                    path: 'govishop-users',
                    component: GovishopUsersComponent,
                  },
                  {
                    path: 'edit-govi-shop-pos-user',
                    component: GoviShopPosUserEditComponent,
                  },
                  {
                    path: 'preview-govi-shop/:id',
                    component: GoviShopPreviewShopComponent,
                  },

                  {
                    path: 'update-govi-shop/:id',
                    component: UpdateGoviShopComponent,
                  },
                ],
              },

              {
                path: 'drivers',
                children: [
                  {
                    path: '',
                    component: ViewDriverComponent,
                    // canActivate: [PermissionGuard],
                    // data: {
                    //   permission: 'Onboard individual collection CO / CCM / DO',
                    // },
                  },

                  {
                    path: 'preview-driver/:id',
                    component: ViewCollectiveOfficerProfileComponent,
                  },
                  {
                    path: 'edit-driver/:id',
                    component: UpdateDistributionOfficerComponent,
                  },
                  {
                    path: 'add-driver',
                    component: CreateDistributionOfficerComponent,
                  },
                ],
              },

              {
                path: 'field-inspectors',
                component: ViewFieldInspectorsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View field officers' },
              },

              {
                path: 'field-officer-profile/:id',
                component: FieldOfficerProfileComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View field officer profile' },
              },
              {
                path: 'edit-field-officer/:id',
                component: EditFiealdOfficerComponent,
              },
              {
                path: 'stakholder-collection-centers',
                component: CollectionAllViewComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View Collection Center' },
              },
              {
                path: 'stakholder-distributed-centers',
                component: ViewPolygonCentersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Stakeholder distribution centres' },
              },
              {
                path: 'view-govicapital-users',
                component: ViewGovicapitalUsersComponent,
              },
              {
                path: 'view-review-drivers',
                component: ViewReviewDriversComponent,
              },
              {
                path: 'self-registered-drivers-review/:id',
                component: SrDriverReviewComponent,
              },
            ],
          },
        ],
      },

      {
        path: 'field-officer',
        children: [
          {
            path: '',
            component: FieldofficersComponent,
          },
        ],
      },

      {
        path: 'market-place',
        children: [
          {
            path: '',
            component: MarketPlaceDashbordComponent,
          },
          {
            path: 'view-current-price',
            component: ViewCurrentMarketPriceComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Current Market Prices' },
          },
          {
            path: 'delete-bulk-price',
            component: MarketPriceBulkDeleteComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Delete Market Prices' },
          },
          {
            path: 'price-bulk-upload',
            component: MarketPriceBulkUploadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Add Market Prices' },
          },
        ],
      },

      {
        path: 'collection-hub',
        children: [
          { path: '', component: CollectionHubComponent },

          {
            path: 'view-collection-centers',
            component: CollectionAllViewComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Collection Centres' },
          },
          {
            path: 'view-current-centre-target/:centerId',
            component: ViewCurrentCenterTargetComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Current Centre Target' },
          },
          {
            path: 'collection-center-dashboard/:id/:comid/:centerName',
            component: CollectionCenterDashboardComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Polygon Centre Dashboard' },
          },
          {
            path: 'update-collection-center/:id',
            component: EditCollectionCenterComponent,
            canActivate: [PermissionGuard],
            data: {
              permission: [
                'Edit Collection Center',
                'Manage Collection Centre',
                'Edit Polygon Collection Centre',
              ],
            },
          },
          {
            path: 'create-company',
            component: CreateCompanyComponent,
            // canActivate: [PermissionGuard],
            // data: { permission: 'Add And Edit Company' },
          },
          {
            path: 'manage-company',
            component: ManageCompanyComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Company List' },
          },
          {
            path: 'add-collection-center',
            component: AddCollectionCenterComponent,
            canActivate: [PermissionGuard],
            data: {
              permission: [
                'Add Collection Center',
                'Onboard Collection Centre',
              ],
            },
          },
          {
            path: 'add-daily-target/:id/:name/:regCode',
            component: AddDailyTargetComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Add Polygon Centre Target' },
          },
          {
            path: 'view-company-head',
            component: ViewCompanyHeadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Company Head Portals' },
          },
          {
            path: 'create-center-head',
            component: CreateCenterHeadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Create Company Head' },
          },
          {
            path: 'edit-center-head/:id',
            component: EditCenterHeadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Edit Company Head' },
          },
          {
            path: 'agro-world-centers',
            component: AgroWorldCentersComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Polygon Centres' },
          },
          {
            path: 'agro-world-center-price/:centerId/:companyId/:centerName',
            component: ViewCenterPriceComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Polygon Centre Price' },
          },
          {
            path: 'preview-collection-center/:id',
            component: PreviewCollectionCenterComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Collection Center' },
          },
          {
            path: 'view-center-head/:id',
            component: ViewCenterHeadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View Company Head' },
          },
          {
            path: 'center-collection-expense/:id',
            component: CenterCollectionExpenceComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Total Centre Collection Expenses' },
          },
          {
            path: 'view-center-officers',
            component: ViewCollectiveOfficerComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Polygon Centre Officers' },
          },
          {
            path: 'farmer-report-invoice/:invNo',
            component: ViewExpencesFarmerReportComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Navigate To Farmer Report Invoice' },
          },

          {
            path: 'view-current-price',
            component: ViewCurrentMarketPriceComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Hub View Current Market Prices' },
          },
          {
            path: 'delete-bulk-price',
            component: MarketPriceBulkDeleteComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Hub Delete Market Prices' },
          },
          {
            path: 'price-bulk-upload',
            component: MarketPriceBulkUploadComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collection Hub Add Market Prices' },
          },
          {
            path: 'edit-collection-officers/:id',
            component: CollectiveofficersEditComponent,
            canActivate: [PermissionGuard],
            data: {
              permission: [
                'Edit Polygon Centre Officers',
                'Manage CO / CCM / DO',
              ],
            },
          },
        ],
      },

      {
        path: 'procurement',
        canActivate: [PermissionGuard],
        data: { permission: 'Procurement Tab' },
        children: [
          {
            path: '',
            component: ProcurementComponent,
          },
          {
            path: 'received-orders',
            component: RecievedOrdersComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Procurement received orders' },
          },

          {
            path: 'define-packages',
            component: DefinePackagesComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Procurement dispatch packages' },
          },
          {
            path: 'todo-define-premade-packages',
            component: TodoDefinePremadePackagesComponent,
          },
          {
            path: 'edit-completed-define-package',
            component: EditCompleatedDefinePremadePackagesComponent,
          },
          {
            path: 'view-dispatched-define-package',
            component: ViewDispatchOrdersComponent,
          },
          {
            path: 'view-centre-requirement',
            component: ViewCentreRequirementComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Procurement centre requirement' },
          },
          {
            path: 'procurement-shortage-history',
            component: ProcurementShortageHistoryComponent,
          },
          // {
          //   path: 'view-shortage-today',
          //   component: ShortageTodayComponent,
          // },
          {
            path: 'view-shortage-today',
            component: EndCollectionShiftCenterComponent,
          },
          {
            path: 'shortage-assign/:id',
            component: ShortageAssignComponent,
          },
          {
            path: 'view-shortage-finalization-today',
            component: ShortageFinalizationTodayComponent,
          },
          {
            path: 'daily-packing-target',
            component: DailyPackingTargetComponent,
          },
          {
            path: 'procurement-product-mismatch-today/:loadedItemId',
            component: ProcumentProductMismatchTodayComponent,
          },
          {
            path: 'pending-procurement-product-mismatch-today',
            component: PendingProductMismatchTodayComponent,
          },
          {
            path: 'add-new-container',
            component: AddNewContainerComponent,
          },
          {
            path: 'edit-container/:id',
            component: AddNewContainerComponent,
          },
          {
            path: 'manage-container-sizes',
            component: ManageContainerSizesComponent,
          },
          {
            path: 'view-all-orders',
            component: ViewAllOrdersComponent,
          },
          {
            path: 'recurring-subscription-orders',
            component: RecurringSubscriptionOrdersComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Procurement recurring and subscription orders' },
          },
          {
            path: 'recurring-subscription-orders/:id/orders',
            component: RecurringPlanOrdersComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Recurring and subscription view all orders' },
          },
        ],
      },

      {
        path: 'dispatch',
        canActivate: [PermissionGuard],
        data: { permission: 'Dispatch Tab' },
        children: [
          {
            path: '',
            component: DispatchComponent,
          },
          {
            path: 'salesdash-orders',
            component: SalesdashOrdersComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Dispatch SalesDash' },
          },

          {
            path: 'package-items',
            component: PackageItemViewComponent,
          },

          {
            path: 'additional-items',
            component: AdditionalItemsComponent,
          },

          {
            path: 'custom-additional-items',
            component: CustomAdditionalItemsComponent,
          },
          {
            path: 'marketplace-dispatch',
            component: DispatchMarketplaceComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Dispatch GoviMart' },
          },
          {
            path: 'view-premade-packages/:id/:inv',
            component: ViewPremadePackagesComponent,
          },
          {
            path: 'dispatch-package/:id/:orderId',
            component: DispachPackagesComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View dispatch package items' },
          },
          {
            path: 'dispatch-additional-items/:id',
            component: DispatchAdditionalItemsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View dispatch additional items' },
          },
        ],
      },

      {
        path: 'market',
        canActivate: [PermissionGuard],
        data: { permission: 'GoviMart Tab' },
        children: [
          {
            path: 'dashboard',
            component: MarketPlaceDashbordComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: MarketPlaceActionsComponent,
              },
              {
                path: 'add-product',
                component: MarketAddProductComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add product' },
              },
              {
                path: 'view-products-list',
                component: ViewProductsListComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View products list' },
              },
              {
                path: 'add-coupen',
                component: AddCoupenComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add coupon' },
              },
              {
                path: 'view-coupen',
                component: ViewCoupenComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View coupon list' },
              },
              {
                path: 'add-package',
                component: AddPackageComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add packages' },
              },
              {
                path: 'edit-product/:id',
                component: MarketEditProductComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit product' },
              },
              {
                path: 'view-packages-history',
                component: ViewPackageHistoryComponent,
              },
              {
                path: 'view-packages-list',
                component: ViewPackageListComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View packages list' },
              },
              {
                path: 'view-package-addons',
                component: ViewAddonPackageListComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View packages list' },
              },
              {
                path: 'edit-packages/:id',
                component: MarketEditPackagesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit packages' },
              },
              {
                path: 'view-package-details/:id',
                component: ViewPackageDetailsComponent,
              },
              {
                path: 'banner-list',
                component: BannerListComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'GoviMart Media' },
              },
              {
                path: 'view-product-types',
                component: ViewProductTypesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View product type' },
              },
              {
                path: 'add-product-type',
                component: AddProductTypesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Add product type' },
              },
              {
                path: 'subscription',
                component: SubsriptionComponent,
                // canActivate: [PermissionGuard],
                // data: { permission: 'GoviMart Subscriptions' },
              },
              {
                path: 'edit-product-type/:id',
                component: EditProductTypesComponent,
              },

              {
                path: 'view-retail-orders',
                component: ViewRetailOrdersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View retail orders' },
              },

              {
                path: 'view-delivery-charges',
                component: ViewDeliveryChargesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View delivery charges' },
              },
              {
                path: 'upload-delivery-charges',
                component: UploadDeliveryChargesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Upload delivery charges' },
              },
              {
                path: 'view-retail-customers',
                component: ViewRetailCustomeresComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View retail customer' },
              },
              {
                path: 'define-package-view',
                component: DefinePackageViewComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Define packages' },
              },
              {
                path: 'view-package-history',
                component: ViewPackageHistoryComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View package history' },
              },
              {
                path: 'view-wholesale-customers',
                component: ViewWholesaleCustomersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View wholesale customer' },
              },
              {
                path: 'view-order-details/:id',
                component: ViewCustomerOrdersComponent,
              },
              {
                path: 'edit-coupen/:id',
                component: EditCoupenComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Edit coupon' },
              },
              {
                path: 'view-wholesale-orders',
                component: ViewWholwsaleOrdersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'View wholesale orders' },
              },
              {
                path: 'upload-retail-products-list-prices',
                component: UploadProductsListPricesComponent,
                data: { type: 'retail' },
                // canActivate: [PermissionGuard],
                // data: { permission: 'Upload retail products list prices' },
              },
              {
                path: 'upload-wholesale-products-list-prices',
                component: UploadProductsListPricesComponent,
                data: { type: 'wholesale' },
                // canActivate: [PermissionGuard],
                // data: { permission: 'Upload wholesale products list prices' },
              },
            ],
          },
        ],
      },
      {
        path: 'sales-dash',
        children: [
          {
            path: 'dashboard',
            component: SalesDashDbComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: SalesDashComponent,
              },
              {
                path: 'customer',
                component: CustomersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Sales Dash customer' },
              },

              {
                path: 'view-orders',
                component: ViewOrdersComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Sales Dash view orders' },
              },

              {
                path: 'sales-targets',
                component: SalesTargetComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Sales Dash sales targets' },
              },
              {
                path: 'customers-orders/:id',
                component: CustomerOrdersComponent,
              },
              {
                path: 'buyer-approvals',
                component: BuyerApprovalsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Sales Dash buyer approvals' },
              },
              {
                path: 'total-buyer-value',
                component: TotalBuyerValueComponent,
                // canActivate: [PermissionGuard],
                // data: { permission: 'Sales Dash total buyer value' },
              },
              {
                path: 'wholesale-buyer/document/:id',
                component: WholesaleBuyerViewDocumentComponent,
                // canActivate: [PermissionGuard],
                // data: { permission: 'Sales Dash buyer approvals' },
              },
              {
                path: 'agent-ratings',
                component: SalesAgentRatingsComponent,
                // canActivate: [PermissionGuard],
                // data: { permission: 'Sales Dash agent ratings' },
              },
              {
                path: 'onboard-w-buyers',
                component: OnboardWBuyersComponent,
              },
              {
                path: 'sales-agent',
                children: [
                  {
                    path: '',
                    component: ViewSalesAgentsComponent,
                  },
                  {
                    path: 'preview-sales-agents/:id',
                    component: PreviewSalesAgentsComponent,
                    // canActivate: [PermissionGuard],
                    // data: { permission: ['View individual sales agent'] },
                  },
                  {
                    path: 'edit-sales-agents/:id',
                    component: EditSalesAgentComponent,
                    // canActivate: [PermissionGuard],
                    // data: { permission: 'Edit sales agent' },
                  },
                  {
                    path: 'create-sales-agents',
                    component: CreateSalesAgentsComponent,
                    // canActivate: [PermissionGuard],
                    // data: { permission: ['Onboard sales agent'] },
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        path: 'complaints',
        children: [
          {
            path: '',
            component: ComplaintsDashbordComponent,
          },
          {
            path: 'view-complains',
            component: ViewComplainComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'GoviCare Complaint' },
          },
          {
            path: 'collection-center-complains',
            component: CollectionCenterViewComplainComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Collector Complaint' },
          },
          {
            path: 'manage-applications',
            component: ManageApplicationsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Manage application' },
          },
          {
            path: 'add-complain-Categories',
            component: AddComplainCategoriesComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Add complaint categories' },
          },
          {
            path: 'manage-complaints-categories/:id',
            component: ManageComplaintsCategoriesComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'View complaint categories' },
          },
          {
            path: 'edit-complaint-categories/:id',
            component: EditComplainCagegoriesComponent,
          },
          {
            path: 'view-selected-complain/:id/:farmerName',
            component: ViewSelectedComplainComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply GoviCare complaint' },
          },
          {
            path: 'view-center-complain/:id',
            component: ViewCenterComplainComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply Collector complaint' },
          },
          {
            path: 'view-sales-dash-complain',
            component: ViewSalesDashComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Sales Agent Complaint' },
          },
          {
            path: 'view-selected-sales-dash-complain/:id/:firstName',
            component: ViewSelectedSalesDashComplainComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply Sales complaint' },
          },
          {
            path: 'retail-complaints',
            component: RetailComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Retail Complaint' },
          },
          {
            path: 'wholesale-complaints',
            component: WholesaleComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Wholesale Complaint' },
          },
          {
            path: 'selected-retail-complaints/:id',
            component: SelectedRetailComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply Retail complaint' },
          },
          {
            path: 'selected-wholesale-complaints/:id',
            component: SelectedwholesaleComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply Wholesale complaint' },
          },
          {
            path: 'field-officer-complain/:id',
            component: GoviLinkViewComplaintComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'Reply GoviLink complaint' },
          },
          {
            path: 'distributed-center-complains',
            canActivate: [PermissionGuard],
            data: { permission: 'Distribution Complaint' },
            children: [
              {
                path: '',
                component: ViewAllDisributionComplainComponent,
              },
              {
                path: 'view-complain/:id',
                component: ViewEachDistributedComplainComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Reply Distribution complaint' },
              },
            ],
          },
          {
            path: 'field-officer-complaints',
            component: FiealdOfficerComplaintsComponent,
            canActivate: [PermissionGuard],
            data: { permission: 'GoviLink Complaint' },
          },
          {
            path: 'driver-complaints',
            canActivate: [PermissionGuard],
            data: { permission: 'driver Complaints' },
            children: [
              {
                path: '',
                component: ViewDriverComplaintsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'view driver Complaints' },
              },
              {
                path: 'view-each-complain/:id',
                component: DriverComplainComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Reply Driver complaint' },
              },
            ],
          },
        ],
      },
      {
        path: 'settings',
        children: [
          {
            path: '',
            component: ComplaintsDashbordComponent,
          },
          {
            path: 'view-roles',
            component: RoleSelectionComponent,
          },
          {
            path: 'give-permissions/:id',
            component: PermissionAreaComponent,
          },
        ],
      },
      {
        path: 'distribution-hub',
        children: [
          { path: 'dashboard', component: DistributionHubDashboardComponent },
          {
            path: 'action',
            children: [
              { path: '', component: DistributionhubComponent },
              {
                path: 'reasons-to-return',
                component: TransportReasonsToReturnComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Transportation reason to return' },
              },
              {
                path: 'todays-deliveries',
                component: TodaysDeliveriesComponent,
              },

              {
                path: 'recieved-returns',
                component: RecievedReturnsComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Transportation received returns' },
              },

              {
                path: 'reasons-to-hold',
                component: TransportReasonsToHoldComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Transportation reason to hold' },
              },

              {
                path: 'view-vehicles',
                component: ViewVehiclesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Transportation view vehicles' },
              },
              {
                path: 'create-company',
                component: CreateCompanyComponent,
                canActivate: [PermissionGuard],
                data: {
                  permission: [
                    'Add And Edit Company',
                    'Distribution Hub add new company',
                    'View Company',
                  ],
                },
              },
              {
                path: 'transport',
                children: [
                  {
                    path: '',
                    component: DistributionhubTransportActionComponent,
                    canActivate: [PermissionGuard],
                    data: { permission: 'Distribution Hub transportation' },
                  },
                ],
              },
              {
                path: 'view-companies',
                component: ViewCompaniesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Distribution Hub companies' },
              },
              {
                path: 'view-distribution-company',
                component: DistributionViewCompanyComponent,
              },
              {
                path: 'view-destribition-center',
                component: ViewDistributionCenterComponent,
              },
              {
                path: 'add-distribution-officer/:id/:companyName',
                component: AddDistributionOfficerComponent,
              },

              {
                path: 'add-destribition-center',
                component: AddDestributionCenterComponent,
              },
              {
                path: 'edit-distribution-officer/:id',
                component: EditDistributionOfficerComponent,
              },
              {
                path: 'view-polygon-centers',
                children: [
                  {
                    path: '',
                    component: ViewPolygonCentersComponent,
                  },
                  {
                    path: 'distribution-center-dashboard/:id',
                    component: MainDashboardLayoutComponent,
                  },

                  {
                    path: 'order-packing-progress-dashboard/:id',
                    component: OrderPackingProgressDashboardComponent,
                  },

                  {
                    path: 'officer-and-target-dashboard/:id',
                    component: OfficerAndTargetDashboardComponent,
                  },

                  {
                    path: 'edit-distribution-officer/:id',
                    component: UpdateDistributionOfficerComponent,
                  },

                  {
                    path: 'selected-officer-target',
                    component: SelectedOfficerTargetComponent,
                  },
                  {
                    path: 'distributed-officer-profile/:id',
                    component: ViewCollectiveOfficerProfileComponent,
                  },
                  {
                    path: 'view-distribution-drivers/:id',
                    component: DriversAndVehiclesComponent,
                  },
                  {
                    path: 'pikup-oder-records-main/:id',
                    component: PikupOderRecordsMainComponent,
                  },
                  {
                    path: 'received-cash-today/:id',
                    component: ReceivedCashTodayComponent,
                  },
                  {
                    path: 'home-delivery-order-records',
                    component: CenterHomeDeliveryOrdersComponent,
                  },
                  {
                    path: 'view-pikup-chash-revenue/:id',
                    component: ViewPikupCashRevenueComponent,
                  },
                  {
                    path: 'view-delivery-revenue/:id',
                    component: ViewDeliveryRevenueComponent,
                  },
                ],
              },
              {
                path: 'view-distribution-centre/:id',
                component: ViewDestributionCenterComponent,
              },
              {
                path: 'edit-distribution-centre/:id',
                component: EditDistributionCentreComponent,
              },
              {
                path: 'view-head-portal/:id',
                component: ViewHeadPortalComponent,
              },
              {
                path: 'assign-cities',
                component: AssignCitiesComponent,
                canActivate: [PermissionGuard],
                data: { permission: 'Distribution Hub assign cities' },
              },
              {
                path: 'view-customer-orders',
                component: DistributionViewCustomerOrdersComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'govi-link',
        children: [
          {
            path: 'dashboard',
            component: GoviLinkDashbordComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: GovilinkComponent,
              },
              {
                path: 'add-services',
                component: AddServicesComponent,
              },
              {
                path: 'edit-services/:id',
                component: EditServicesComponent,
              },
              {
                path: 'view-services-list',
                component: ViewServicesListComponent,
              },
              {
                path: 'view-govi-link-jobs',
                component: ViewGoviLinkJobsComponent,
              },
              {
                path: 'view-job-history',
                component: ViewJobHistoryComponent,
              },
              {
                path: 'view-govi-link-jobs-farmer-audit-response',
                component: ViewGoviLinkJobsFarmerAuditResponseComponent,
              },

              {
                path: 'view-govi-link-jobs-service-request-response',
                component: GoviLinkJobsServiceRequestResponseComponent,
              },
              {
                path: 'view-govi-link-jobs-farmer-cluster-audit-response',
                component: ViewJobHistoryFarmerClusterAuditResponseComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'call-centers',
        children: [
          {
            path: 'dashboard',
            component: CallCenterDashboardComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: CallCenterActionComponent,
              },
              {
                path: 'govi-care-call',
                component: CallCenterComponentComponent,
              },
              {
                path: 'call-logs',
                component: AllCallLogsComponent,
              },
              {
                path: 'ivr-call-summary',
                component: IvrCallSummaryComponent,
              },
              {
                path: 'ivr-live-call-log',
                component: IvrLiveCallListComponent,
              },
            ],
          },
        ],
      },
      {
        path: 'govi-shop',
        children: [
          {
            path: 'dashboard',
            component: GovishopDashbordComponent,
          },
          {
            path: 'action',
            children: [
              {
                path: '',
                component: GovishopActionComponent,
              },
              {
                path: 'all-govi-shops',
                canActivate: [PermissionGuard],
                data: { permission: 'View All Govi Shops' },
                component: ViewAllShopsComponent,
              },

              {
                path: 'all-shop-requests',
                canActivate: [PermissionGuard],
                data: { permission: 'View All Shop Requests' },
                component: GovishopViewShopsComponent,
              },
              {
                path: 'all-branches-pershop',
                canActivate: [PermissionGuard],
                data: { permission: 'View branches per shop' },
                component: ViewBranchesPerShopComponent,
              },
              {
                path: 'branch-products/:branchId',
                component: ViewBranchProductsComponent,
              },
              {
                path: 'update-govi-shop/:id',
                canActivate: [PermissionGuard],
                data: { permission: 'edit govi shop' },
                component: UpdateGoviShopComponent,
              },

              {
                path: 'all-govi-shops/preview-govi-shop/:id',
                canActivate: [PermissionGuard],
                data: { permission: 'preview govi shop' },
                component: GoviShopPreviewShopComponent,
              },
              {
                path: 'deleted-suppliers',
                canActivate: [PermissionGuard],
                data: { permission: 'View All Deleted Suppliers' },
                component: AllDeletedSuppliersComponent,
              },
              {
                path: 'view-branch-details/:id',
                component: ViewBranchDetailsComponent,
              },

              {
                path: 'all-branches',
                canActivate: [PermissionGuard],
                data: { permission: 'View All Branches' },
                component: ViewBranchesPerShopComponent,
              },

              {
                path: 'edit-branch/:branchId',
                component: EditBranchComponent,
              },

              {
                path: 'view-delete-shops',
                component: ViewDeleteShopsComponent,
              },
              {
                path: 'preview-govi-shop/:id',
                component: GoviShopPreviewShopComponent,
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '**', component: NotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
