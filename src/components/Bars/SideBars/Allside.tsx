import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LogoutIcon from "@mui/icons-material/Logout";
import { MENU_CONFIG, STYLE_CONFIG } from "./sidebarConfig";
import type { MenuItem } from "./sidebarConfig";

interface SidebarProps {
  onCollapse?: (collapsed: boolean) => void;
  role: string;
  user?: {
    fullName?: string;
    name?: string;
    role?: string;
  };
}

const Sidebar: React.FC<SidebarProps> = ({ onCollapse, role, user }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ fullName?: string; name?: string; role?: string } | null>(user || null);
  const navigate = useNavigate();

  const menuItems: MenuItem[] = MENU_CONFIG[role] || MENU_CONFIG.customer;
  const styles = STYLE_CONFIG[role] || STYLE_CONFIG.customer;

  useEffect(() => {
    if (!user) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } else {
      setCurrentUser(user);
    }
  }, [user]);

  const toggleSidebar = () => {
    const newCollapsedState = !isCollapsed;
    setIsCollapsed(newCollapsedState);
    onCollapse?.(newCollapsedState);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Dark Honey/Bee Theme Colors
  const textColor = "text-amber-100/70";
  const borderColor = "border-amber-900/40";
  const hoverBg = "hover:bg-amber-900/40 hover:text-amber-50";
  const glassBg = "bg-gradient-to-b from-amber-950/80 to-amber-900/60 backdrop-blur-md";

  const getInitials = (name: string) => {
    if (!name) return "G";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      {/* Mobile Overlay Backdrop */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-20 md:hidden transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Persistent Sidebar - Much Darker Background */}
      <aside
        className={`fixed h-full top-0 left-0 z-30 transition-all duration-500 ease-in-out shadow-2xl ${
          isCollapsed ? "w-20" : "w-72"
        } ${styles.desktop} border-r ${borderColor} bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950`}
      >
        {/* Logo Section */}
        <div className={`h-32 px-4 flex flex-col items-center justify-center border-b ${borderColor} relative group bg-gradient-to-b from-amber-950/50 to-gray-900`}>
          {!isCollapsed ? (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
              <img
                src="/src/assets/LogoWithName1.png"
                alt="Logo"
                className="h-24 w-auto object-contain filter drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]"
              />
            </div>
          ) : (
            <img
              src="/src/assets/LogoWithName1.png"
              alt="Logo"
              className="h-12 w-auto object-contain filter drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]"
            />
          )}

          <button
            onClick={toggleSidebar}
            className={`absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-amber-600 text-amber-50 shadow-[0_0_15px_rgba(245,158,11,0.5)] hover:scale-110 active:scale-95 transition-all duration-200 z-40 md:opacity-0 md:group-hover:opacity-100 border border-amber-500/30`}
          >
            {isCollapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="flex flex-col gap-1 px-4 mt-8 h-[calc(100vh-320px)] overflow-y-auto no-scrollbar">
          {menuItems.map((item) => (
            <NavLink
              key={`${item.label}-${item.to}`}
              to={item.to}
              className={({ isActive }) =>
                `group relative capitalize px-4 py-3.5 rounded-lg text-sm font-medium tracking-tight transition-all duration-300 flex items-center gap-4 ${
                  isActive
                    ? "bg-gradient-to-r from-amber-900/50 to-amber-800/30 text-amber-50 border-l-4 border-amber-500 shadow-inner"
                    : `${textColor} ${hoverBg} hover:translate-x-1 hover:border-l-2 hover:border-amber-800/50`
                } ${isCollapsed ? "justify-center px-0 border-l-0" : ""}`
              }
              title={isCollapsed ? item.label : ""}
            >
              <span className={`flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-amber-300`}>
                {item.icon}
              </span>
              {!isCollapsed && <span className="tracking-wide">{item.label}</span>}
              {!isCollapsed && (
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-amber-500 opacity-0 transition-all duration-300 group-hover:opacity-100 shadow-[0_0_8px_#F59E0B]" />
              )}
            </NavLink>
          ))}
        </nav>

        {/* User & Footer Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-4">
          <div className={`${glassBg} rounded-xl p-4 border ${borderColor} shadow-inner group transition-all duration-300`}>
            {!isCollapsed ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-700 flex items-center justify-center text-amber-50 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)] ring-2 ring-amber-500/40">
                  {getInitials(currentUser?.fullName || currentUser?.name || "G")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate text-amber-50">
                    {currentUser?.fullName || currentUser?.name || "Guest User"}
                  </p>
                  <p className="text-xs text-amber-300 font-medium uppercase tracking-wider">
                    {currentUser?.role || role}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-amber-200/60 hover:text-amber-100 hover:bg-amber-900/50 transition-all"
                  title="Logout"
                >
                  <LogoutIcon fontSize="small" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div 
                  className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-700 flex items-center justify-center text-amber-50 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)] ring-2 ring-amber-500/40 cursor-pointer"
                  title={`${currentUser?.fullName || currentUser?.name || "Guest"}`}
                >
                  {getInitials(currentUser?.fullName || currentUser?.name || "G")}
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl bg-amber-900/40 text-amber-300 hover:bg-amber-800/50 hover:text-amber-100 transition-all"
                  title="Logout"
                >
                  <LogoutIcon fontSize="small" />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={toggleSidebar}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-gray-900/60 ${textColor} hover:bg-gray-800/70 hover:text-amber-100 transition-all duration-300 border ${borderColor} group ${
              isCollapsed ? "justify-center" : ""
            }`}
          >
            <MenuIcon className="group-hover:rotate-90 transition-transform duration-500" />
            {!isCollapsed && <span className="text-sm font-medium">Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;