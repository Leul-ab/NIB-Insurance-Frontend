import React from "react";
import Sidebar from "./Allside";

interface SidebarProps {
    open: boolean;
    onClose: () => void;
    onCollapse?: (collapsed: boolean) => void;
}

const OperatorSidebar: React.FC<SidebarProps> = (props) => {
    return <Sidebar {...props} role="operator" />;
};

export default OperatorSidebar;
