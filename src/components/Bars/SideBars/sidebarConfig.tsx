import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Category as CategoryIcon,
  Payment as PaymentIcon,
  Help as SupportIcon,
  Assignment as PolicyIcon,
  Receipt as ClaimsIcon,
  // Business as BusinessIcon,
  AccountBalance as FinanceIcon,
  Groups as TeamIcon,
  // Task as TaskIcon,
  Description as ApplicationsIcon,
  Campaign as CampaignIcon,
  Newspaper as NewspaperIcon,
} from "@mui/icons-material";

import { FiLock } from "react-icons/fi";
import AccountCircleIcon from '@mui/icons-material/ManageAccounts';

export interface MenuItem {
  label: string;
  to: string;
  icon: React.ReactElement;
}

export const MENU_CONFIG: Record<string, MenuItem[]> = {
  admin: [
    { label: "Dashboard", to: "/admindash", icon: <DashboardIcon /> },
    { label: "User Management", to: "/UserManagment", icon: <PeopleIcon /> },
    { label: "Category Management", to: "/catagoyinadmin", icon: <CategoryIcon /> },
    // { label: "Policy", to: "/payment", icon: <PaymentIcon /> },
    // { label: "Report", to: "/support", icon: <SupportIcon /> },
  ],

  customer: [
    { label: "Dashboard", to: "/customerdash", icon: <DashboardIcon /> },
    { label: "Policy", to: "/policy", icon: <PolicyIcon /> },
    { label: "Claims", to: "/claims", icon: <ClaimsIcon /> },
    { label: "Payment", to: "/payment", icon: <PaymentIcon /> },
    { label: "My Profile", to: "/customer/profile", icon: <AccountCircleIcon /> },
  ],

  finance: [
    { label: "Dashboard", to: "/financedash", icon: <DashboardIcon /> },
    // { label: "See Applications", to: "/finance-applications", icon: <ApplicationsIcon /> },
    { label: "Client Applications", to: "/client-finance-application", icon: <ApplicationsIcon /> },
    { label: "Claim Payout", to: "/financeofficer/payout-page", icon: <FinanceIcon /> },
    // { label: "Final Claim Payout", to: "/financeofficer/final-claim-payout", icon: <FinanceIcon /> },
    { label: "Claim Payment Hisotry", to: "/financeofficer/claim-payout-history", icon: <PaymentIcon /> },
    { label: "Myprofile", to: "/financeofficer/profile", icon: <AccountCircleIcon /> },
    { label: "Change Password", to: "/finance/change-password", icon: <FiLock /> },
  ],

  manager: [
    { label: "Dashboard", to: "/managerdash", icon: <DashboardIcon /> },
    { label: "Claim Review", to: "/manager/claims", icon: <ClaimsIcon /> },
    { label: "Announcement", to: "/manager/announcement", icon: <CampaignIcon /> },
    { label: "Post News", to: "/manager/news", icon: <NewspaperIcon /> },
    { label: "Myprofile", to: "/manager/profile", icon: <AccountCircleIcon /> },
    { label: "Change Password", to: "/manager/change-password", icon: <FiLock /> },
  ],

  operator: [
    { label: "Dashboard", to: "/operatingdash", icon: <DashboardIcon /> },
    { label: "Claims", to: "/operatingofficer/claim-review", icon: <ClaimsIcon /> },
    { label: "Recent transaction", to: "/Recent-transaction", icon: <PaymentIcon /> },
    { label: "Myprofile", to: "/operatingofficer/profile", icon: <AccountCircleIcon /> },
    { label: "Change Password", to: "/operator/change-password", icon: <FiLock /> },
  ],
};

export const STYLE_CONFIG: Record<string, { desktop: string; mobile: string; active: string; hover: string }> = {
  admin: {
    desktop: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    mobile: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    active: "bg-[#FFC107] text-[#1a0f02] shadow-[0_0_20px_rgba(255,193,7,0.3)]",
    hover: "hover:bg-white/5",
  },
  customer: {
    desktop: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    mobile: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    active: "bg-[#FFC107] text-[#1a0f02] shadow-[0_0_20px_rgba(255,193,7,0.3)]",
    hover: "hover:bg-white/5",
  },
  finance: {
    desktop: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    mobile: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    active: "bg-[#FFC107] text-[#1a0f02] shadow-[0_0_20px_rgba(255,193,7,0.3)]",
    hover: "hover:bg-white/5",
  },
  manager: {
    desktop: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    mobile: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    active: "bg-[#FFC107] text-[#1a0f02] shadow-[0_0_20px_rgba(255,193,7,0.3)]",
    hover: "hover:bg-white/5",
  },
  operator: {
    desktop: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    mobile: "bg-gradient-to-b from-[#5c3c10] to-[#1a0f02]",
    active: "bg-[#FFC107] text-[#1a0f02] shadow-[0_0_20px_rgba(255,193,7,0.3)]",
    hover: "hover:bg-white/5",
  },
};
