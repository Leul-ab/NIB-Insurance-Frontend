import React from "react";
import { FiEdit2, FiTrash, FiUser, FiEye, FiBriefcase, FiDollarSign, FiTool } from "react-icons/fi";
import ReusableTable from "./ReusableTable";
import { TableRow, TableCell } from "@mui/material";

interface User {
  id: string;
  fullName: string;
  email: string;
  mobilePhone?: string;
  imageUrl?: string;
  userName?: string;
  gender?: string;
  region?: string;
  city?: string;
  subCity?: string;
  nationalIdOrPassport?: string;
  createdAt?: string;
  role?: string; // Add role field to User
}

interface UserTableProps {
  data: User[];
  role: string;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
  onView?: (user: User) => void;
}

const UserTable: React.FC<UserTableProps> = ({ data, role, onEdit, onDelete, onView }) => {
  const columns = [
    { label: "User", key: "fullName" },
    { label: "Contact", key: "email" },
    { label: "Role", key: "role" },
    { label: "Actions", key: "actions", align: "center" as const },
  ];

  // Get role icon and color based on either the global role or user-specific role
  const getRoleAvatar = (userRole?: string) => {
    const effectiveRole = userRole || role;
    switch (effectiveRole) {
      case "Manager":
        return {
          icon: <FiBriefcase className="h-5 w-5" />,
          bgColor: "bg-blue-100",
          textColor: "text-blue-600",
          iconBg: "bg-blue-500",
          label: "Manager"
        };
      case "Finance Officer":
        return {
          icon: <FiDollarSign className="h-5 w-5" />,
          bgColor: "bg-green-100",
          textColor: "text-green-600",
          iconBg: "bg-green-500",
          label: "Finance Officer"
        };
      case "Operation Officer":
        return {
          icon: <FiTool className="h-5 w-5" />,
          bgColor: "bg-purple-100",
          textColor: "text-purple-600",
          iconBg: "bg-purple-500",
          label: "Operation Officer"
        };
      default: // Client
        return {
          icon: <FiUser className="h-5 w-5" />,
          bgColor: "bg-amber-100",
          textColor: "text-amber-600",
          iconBg: "bg-amber-500",
          label: "Client"
        };
    }
  };

  return (
    <ReusableTable
      columns={columns}
      data={data}
      stickyLastColumn
      renderRow={(user, index) => {
        const roleAvatar = getRoleAvatar(user.role);
        return (
          <TableRow
            key={user.id}
            className={`hover:bg-amber-50 transition-colors ${index % 2 === 0 ? "bg-amber-50/30" : "bg-white"
              }`}
          >
            {/* User Info */}
            <TableCell className="py-4 px-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center overflow-hidden">
                  {user.imageUrl ? (
                    // Show actual image for Clients
                    <img
                      className="h-10 w-10 object-cover"
                      src={user.imageUrl}
                      alt={user.fullName}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    // Show role-specific avatar
                    <div className={`h-10 w-10 flex items-center justify-center ${roleAvatar.bgColor} ${roleAvatar.textColor}`}>
                      {roleAvatar.icon}
                    </div>
                  )}
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-amber-900">{user.fullName}</div>
                  {/* <div className="text-sm text-amber-600">{user.userName || "-"}</div> */}
                </div>
              </div>
            </TableCell>

            {/* Contact Info */}
            <TableCell className="py-4 px-6">
              <div className="text-sm text-amber-900">{user.email || "—"}</div>
              <div className="text-sm text-amber-800">{user.mobilePhone || "—"}</div>
              {/* {user.gender && (
                <div className="text-xs text-amber-700">Gender: {user.gender}</div>
              )}
              {user.createdAt && (
                <div className="text-xs text-amber-700">Joined: {new Date(user.createdAt).toLocaleDateString()}</div>
              )} */}
            </TableCell>

            {/* Role Badge */}
            <TableCell className="py-4 px-6">
              <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full ${roleAvatar.bgColor} ${roleAvatar.textColor} border ${roleAvatar.label === "Manager" ? "border-blue-200" : roleAvatar.label === "Finance Officer" ? "border-green-200" : roleAvatar.label === "Operation Officer" ? "border-purple-200" : "border-amber-200"}`}>
                {roleAvatar.icon}
                {roleAvatar.label}
              </span>
            </TableCell>

            {/* Actions */}
            <TableCell className="py-4 px-6 text-center">
              <div className="flex justify-center gap-2">
                <button
                  className="p-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-700 transition-colors"
                  onClick={() => onEdit && onEdit(user)}
                  title="Edit user"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>

                <button
                  className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-600 transition-colors"
                  onClick={() => onView && onView(user)}
                  title="View full details"
                >
                  <FiEye className="w-4 h-4" />
                </button>

                <button
                  className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors"
                  onClick={() => onDelete && onDelete(user)}
                  title="Delete user"
                >
                  <FiTrash className="w-4 h-4" />
                </button>
              </div>
            </TableCell>
          </TableRow>
        );
      }}
    />
  );
};

export default UserTable;