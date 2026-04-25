
import React, { lazy, Suspense, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Type definitions
type Role = 'admin' | 'customer' | 'finance' | 'manager' | 'operator';

// Lazy-loaded components
const FirstPage = lazy(() => import('../pages/FirstPage'));
const SignIn = lazy(() => import('../pages/Auth/signin'));
const Dash = lazy(() => import('../pages/1/dash'));
const Otp = lazy(() => import('../pages/Auth/OTPForm'));
const ForgetPassword = lazy(() => import('../pages/Auth/ForgotPassword'));
const ChangePassword = lazy(() => import('../pages/Auth/ChangePassword'));
const SelfRegistedClient = lazy(() => import('../pages/Auth/SelfRegisteredClient'));
const ChangePasswordPage = lazy(() => import('../pages/Auth/ChangePasswordPage'));
const LogedinchangePassword = lazy(() => import('../pages/Auth/LogedinchangePassword'));

// public claim for life insurace 
const PublicClaimWizard = lazy(() => import('../pages/Actors/Guest/Claim/PublicClaimWizard'));

// public news page
const PublicNewsPage = lazy(() => import('../pages/Actors/Guest/News/PublicNewsPage'));

// Admin Pages
const AdminDash = lazy(() => import('../pages/Actors/Admin/AdminDash'));
const AdminUserManagment = lazy(() => import('../pages/Actors/Admin/User-managment/UserManagementPage'));
const CatagoryInAdmin = lazy(() => import('../pages/Actors/Admin/Catagory-Managemnt/CatagoryInAdmin'));

// Manager Pages
const ManagerDash = lazy(() => import('../pages/Actors/Manager/ManagerDash'));
const ManagerProfile = lazy(() => import("../pages/Actors/Manager/ManagerProfile"))
const ManagerClaimReview = lazy(() => import("../pages/Actors/Manager/ManagerClaimReview"));
const ManagerPostAnnouncementPage = lazy(() => import("../pages/Actors/Manager/ManagerAnnouncementPage"))
const ManagerNewsPage = lazy(() => import("../pages/Actors/Manager/ManagerNewsPage"));
// Customer Pages
const CoustmerDash = lazy(() => import('../pages/Actors/Coustmer/CoustmerDash'));
const CustomerPolicies = lazy(() => import('../pages/Actors/Coustmer/Policy/CustomerPolicies'));
const CustomerClaims = lazy(() => import('../pages/Actors/Coustmer/Claims/CustomerClaims'));
const FileClaimWizard = lazy(() => import('../pages/Actors/Coustmer/Claims/FileClaimWizard'));

//Customer Pages Insurance Application Steps common for all 
const InsurancePersonalStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/PersonalInfoStep'));
const InsuranceCalculationStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/InsuranceCalculationStep'));

// Customer Pages Insurance Application Steps(the middle one )
const HealthInfoStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/HealthInfoStep'));
const LifeInfoStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/LifeInfoStep'));
const InsuranceCarStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/CarInfoStep'));
const BeneficiaryStep = lazy(() => import('../pages/Actors/Coustmer/InsuranceApplication/BeneficiaryStep'));
// const InsuranceCategories = lazy(() => import('../pages/Actors/Coustmer/InsuranceCategories'));
// const CategoryDetails = lazy(() => import('../pages/Actors/Coustmer/CategoryDetails'));
// const InsurancePurchase = lazy(() => import('../pages/Actors/Coustmer/InsurancePurchase'));
const ClientProfilePage = lazy(() => import('../pages/Actors/Coustmer/myprofile/MyProfile'));
const CoustomerInsuranceCategories = lazy(() => import('../pages/Actors/Coustmer/Catagory/CategoryPage'));
const CoustomerInsuranceSubCategories = lazy(() => import('../pages/Actors/Coustmer/Catagory/Subcategories'));
const MyClaimPayout = lazy(() => import('../pages/Actors/Coustmer/MyPayouts'));

// Operating Officer Pages
const OperatingDash = lazy(() => import('../pages/Actors/OperatingOfficer/OpDash'));
const OperatingOfficerClaimReview = lazy(() => import('../pages/Actors/OperatingOfficer/OperatingOfficerClaimReview'));
const ClaimDetails = lazy(() => import('../pages/Actors/OperatingOfficer/ClaimDetails'));
const RecentPayment = lazy(() => import("../pages/Actors/OperatingOfficer/might-Remove/RecentPayments"))
const OperatingProfile = lazy(() => import("../pages/Actors/OperatingOfficer/OperatorProfile"))


// Finance Officer Pages
const FinanceDash = lazy(() => import('../pages/Actors/Finance/FinanceDash'));
const FinanceApplications = lazy(() => import('../pages/Actors/Finance/FinanceApplications'));
const FinanceOfficerClientApplications = lazy(() => import('../pages/Actors/Finance/FinanceOfficerClientApplications'));
const FinanceProfile = lazy(() => import("../pages/Actors/Finance/FinanceProfile"))
const ClaimPayoutHistory = lazy(() => import('../pages/Actors/Finance/PayoutHistory'));
const PayoutPage = lazy(() => import("../pages/Actors/Finance/PayoutPage"))
const FinalClaimPayout = lazy(() => import("../pages/Actors/Finance/FinalPayment/FinalClaimPayout"))
//finace and coustomer combied to do together 
const FinanceOfficerReview = lazy(() => import('../pages/Actors/Coustmer/payment/FinanceOfficerReview'));
const PaymentStep = lazy(() => import('../pages/Actors/Coustmer/payment/PaymentStep'));
const RejectionPage = lazy(() => import('../pages/Actors/Coustmer/payment/RejectionPage'));



// Sidebars for different roles
const AdminSidebar = lazy(() => import('../components/Bars/SideBars/Admin'));
const CustomerSidebar = lazy(() => import('../components/Bars/SideBars/Customer'));
const FinanceSidebar = lazy(() => import('../components/Bars/SideBars/Finance'));
const ManagerSidebar = lazy(() => import('../components/Bars/SideBars/Manager'));
const OperatorSidebar = lazy(() => import('../components/Bars/SideBars/Operating'));

// Top Navigation Bar for Customer
const CustomerTopNav = lazy(() => import('../components/Bars/TopBar/CustomerTopNav'));

interface DashboardLayoutProps {
  children: React.ReactNode;
  SidebarComponent: React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  SidebarComponent
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleSidebarCollapse = (collapsed: boolean) => {
    setIsSidebarCollapsed(collapsed);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50">
      {/* Sidebar */}
      <SidebarComponent
        onCollapse={handleSidebarCollapse}
      />

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-20 md:ml-72'
        }`}>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

// Customer Layout with Top Navigation
interface CustomerLayoutProps {
  children: React.ReactNode;
}

const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-amber-50/30">
      <CustomerTopNav />
      <main className="pt-16 lg:pt-16">
        {children}
      </main>
    </div>
  );
};

interface ProtectedRouteWrapperProps {
  role: Role;
  component: React.LazyExoticComponent<React.ComponentType<Record<string, never>>>;
}

const ProtectedRouteWrapper: React.FC<ProtectedRouteWrapperProps> = ({
  role,
  component: Component
}) => {
  // Map roles to their respective sidebar components
  const getSidebarComponent = (): React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>> => {
    switch (role) {
      case 'admin': return AdminSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
      case 'customer': return CustomerSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
      case 'finance': return FinanceSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
      case 'manager': return ManagerSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
      case 'operator': return OperatorSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
      default: return AdminSidebar as unknown as React.LazyExoticComponent<React.ComponentType<Record<string, unknown>>>;
    }
  };

  const SidebarComponent = getSidebarComponent();

  return (
    <DashboardLayout SidebarComponent={SidebarComponent}>
      <Component />
    </DashboardLayout>
  );
};

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    }>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<FirstPage />} />
        <Route path="/Startpage" element={<FirstPage />} />
        <Route path="/login" element={<SignIn />} />
        <Route path="/dashboard" element={<Dash />} />
        <Route path="/otp" element={<Otp />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/reset-password" element={<ChangePassword />} />
        <Route path="/selfcreatedclient" element={<SelfRegistedClient />} />
        <Route path="/public-claim" element={<PublicClaimWizard />} />
        <Route path="/public-news" element={<PublicNewsPage />} />

        {/* Authenticated Change Password (Forced or Voluntary) */}
        <Route path="/change-password" element={<ChangePasswordPage />} />

        {/* Admin Routes */}
        <Route
          path="/admindash"
          element={<ProtectedRouteWrapper role="admin" component={AdminDash} />}
        />
        <Route
          path="/UserManagment"
          element={<ProtectedRouteWrapper role="admin" component={AdminUserManagment} />}
        />
        <Route
          path="/catagoyinadmin"
          element={<ProtectedRouteWrapper role="admin" component={CatagoryInAdmin} />}
        />

        {/* Customer Routes - Using Top Navigation Layout */}
        <Route
          path="/customerdash"
          element={
            <CustomerLayout>
              <CoustmerDash />
            </CustomerLayout>
          }
        />
        <Route path='/policy'
          element={
            <CustomerLayout>
              <CustomerPolicies />
            </CustomerLayout>
          }
        />

        <Route path='/claims'
          element={
            <CustomerLayout>
              <CustomerClaims />
            </CustomerLayout>
          }
        />

        <Route path='/claims/file'
          element={
            <CustomerLayout>
              <FileClaimWizard />
            </CustomerLayout>
          }
        />

        <Route path="/categories"
          element={
            <CustomerLayout>
              <CoustomerInsuranceCategories />
            </CustomerLayout>
          }
        />


        <Route path="/categories/:id"
          element={
            <CustomerLayout>
              <CoustomerInsuranceSubCategories />
            </CustomerLayout>
          }
        />


        <Route
          path="/customer/profile"
          element={
            <CustomerLayout>
              <ClientProfilePage />
            </CustomerLayout>
          }
        />

        {/* for apply  */}
        <Route path='/apply/personal-info'
          element={
            <CustomerLayout>

              <InsurancePersonalStep />

            </CustomerLayout>
          }
        />

        <Route path='/apply/insurance-calculation'
          element={
            <CustomerLayout>

              <InsuranceCalculationStep />

            </CustomerLayout>
          }
        />

        <Route path='/apply/health-info'
          element={
            <CustomerLayout>
              <HealthInfoStep />
            </CustomerLayout>
          }
        />


        <Route path='/apply/life-info'
          element={
            <CustomerLayout>
              <LifeInfoStep />
            </CustomerLayout>
          }
        />

        <Route path='/apply/car-info'
          element={
            <CustomerLayout>
              <InsuranceCarStep />
            </CustomerLayout>
          }
        />

        <Route path='/apply/beneficiary'
          element={
            <CustomerLayout>
              <BeneficiaryStep />
            </CustomerLayout>
          }
        />

        <Route path='/payment/review'
          element={
            <CustomerLayout>
              <FinanceOfficerReview />
            </CustomerLayout>
          }
        />
        <Route path='/insurance/apply/payment'
          element={
            <CustomerLayout>
              <PaymentStep />
            </CustomerLayout>
          }
        />
        <Route path='/insurance/apply/rejected'
          element={
            <CustomerLayout>
              <RejectionPage />
            </CustomerLayout>
          }
        />
        <Route path='/my-claim-payout'
          element={
            <CustomerLayout>
              <MyClaimPayout />
            </CustomerLayout>
          }
        />

        {/* Operating Officer Routes */}
        <Route
          path="/operatingdash"
          element={<ProtectedRouteWrapper role="operator" component={OperatingDash} />}
        />
        <Route
          path="/operatingofficer/claim-review"
          element={<ProtectedRouteWrapper role="operator" component={OperatingOfficerClaimReview} />}
        />
        <Route
          path="/operatingofficer/claim-details/:id"
          element={<ProtectedRouteWrapper role="operator" component={ClaimDetails} />}
        />

        <Route
          path='/Recent-transaction'
          element={<ProtectedRouteWrapper role="operator" component={RecentPayment} />}

        />

        <Route
          path="/operatingofficer/profile"
          element={<ProtectedRouteWrapper role="operator" component={OperatingProfile} />}
        />


        {/* Finance Officer Routes */}
        <Route
          path="/financedash"
          element={<ProtectedRouteWrapper role="finance" component={FinanceDash} />}
        />

        <Route
          path="/finance-applications"
          element={<ProtectedRouteWrapper role="finance" component={FinanceApplications} />}
        />
        <Route
          path="/client-finance-application"
          element={<ProtectedRouteWrapper role="finance" component={FinanceOfficerClientApplications} />}
        />

        <Route
          path="/financeofficer/profile"
          element={<ProtectedRouteWrapper role="finance" component={FinanceProfile} />}
        />

        <Route
          path="/financeofficer/claim-payout-history"
          element={<ProtectedRouteWrapper role="finance" component={ClaimPayoutHistory} />}
        />

        <Route
          path="/financeofficer/payout-page"
          element={<ProtectedRouteWrapper role="finance" component={PayoutPage} />}
        />

        <Route
          path="/financeofficer/final-claim-payout"
          element={<ProtectedRouteWrapper role="finance" component={FinalClaimPayout} />}
        />






        {/* Manager Routes */}
        <Route
          path="/managerdash"
          element={<ProtectedRouteWrapper role="manager" component={ManagerDash} />}
        />

        <Route
          path="/manager/profile"
          element={<ProtectedRouteWrapper role="manager" component={ManagerProfile} />}
        />

        <Route
          path="/manager/claims"
          element={<ProtectedRouteWrapper role="manager" component={ManagerClaimReview} />}
        />

        <Route
          path="/manager/announcement"
          element={<ProtectedRouteWrapper role="manager" component={ManagerPostAnnouncementPage} />}
        />

        <Route
          path="/manager/news"
          element={<ProtectedRouteWrapper role="manager" component={ManagerNewsPage} />}
        />



        {/* Role-Specific Change Password (Embedded) */}
        <Route
          path="/customer/change-password"
          element={
            <CustomerLayout>
              <LogedinchangePassword />
            </CustomerLayout>
          }
        />
        <Route
          path="/finance/change-password"
          element={<ProtectedRouteWrapper role="finance" component={() => <LogedinchangePassword />} />}
        />
        <Route
          path="/manager/change-password"
          element={<ProtectedRouteWrapper role="manager" component={() => <LogedinchangePassword />} />}
        />
        <Route
          path="/operator/change-password"
          element={<ProtectedRouteWrapper role="operator" component={() => <LogedinchangePassword />} />}
        />

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes; 
