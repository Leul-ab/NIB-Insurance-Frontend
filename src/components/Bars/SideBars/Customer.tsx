import React from "react";
import Sidebar from "./Allside";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onCollapse?: (collapsed: boolean) => void;
}

const CustomerSidebar: React.FC<SidebarProps> = (props) => {
  return <Sidebar {...props} role="customer" />;
};

export default CustomerSidebar;