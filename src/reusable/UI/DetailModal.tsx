import React from "react";
import { X, Sparkles, User, Mail, Phone, Calendar, CheckCircle, Info, Image as ImageIcon, Shield, Heart, FileText, MapPin, Hash, Zap } from "lucide-react";

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: Record<string, any> | null;
  isSubCategory?: boolean;
}

const DetailModal: React.FC<DetailModalProps> = ({ isOpen, onClose, title, data, isSubCategory: isSubCategoryProp }) => {
  if (!isOpen) return null;

  // Helper to check if a string is a date
  const isDate = (val: any) => {
    if (typeof val !== "string") return false;
    const date = new Date(val);
    return !isNaN(date.getTime()) && val.includes("-") && val.length > 8;
  };

  // Helper to format key names
  const formatLabel = (key: string) => {
    const label = key.replace(/([A-Z])/g, " $1");
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  // Helper to get icon for specific fields
  const getFieldIcon = (key: string) => {
    const k = key.toLowerCase();
    if (k.includes("name") || k.includes("fullname") || k.includes("username")) return <User className="w-4 h-4" />;
    if (k.includes("email")) return <Mail className="w-4 h-4" />;
    if (k.includes("phone") || k.includes("mobile")) return <Phone className="w-4 h-4" />;
    if (k.includes("date") || k.includes("createdat")) return <Calendar className="w-4 h-4" />;
    if (k.includes("status") || k.includes("isactive")) return <CheckCircle className="w-4 h-4" />;
    if (k.includes("category") || k.includes("parentid")) return <Zap className="w-4 h-4" />;
    if (k.includes("description")) return <FileText className="w-4 h-4" />;
    if (k.includes("city") || k.includes("region") || k.includes("subcity")) return <MapPin className="w-4 h-4" />;
    if (k.includes("id") || k.includes("passport")) return <Hash className="w-4 h-4" />;
    if (k.includes("insurance") || k.includes("party")) return <Shield className="w-4 h-4" />;
    if (k.includes("life") || k.includes("price")) return <Heart className="w-4 h-4" />;
    return <Info className="w-4 h-4" />;
  };

  // Determine if this is a subcategory (use prop if provided, fallback to parentId existence)
  const isSubCategory = isSubCategoryProp !== undefined ? isSubCategoryProp : !!(data && "parentId" in data);

  // List of fields that should ONLY appear for subcategories
  const subCategorySpecificFields = [
    "fullInsurancePercentage",
    "thirdPartyPercentage",
    "halfLifePrice",
    "fullLifePrice",
  ];

  // Decide which fields to show
  const filterSubCategoryFields = (key: string) => {
    const k = key.toLowerCase();

    // 1. Hide technical/repetitive fields always
    if (["id", "parentid", "imageurl", "imagefile", "createdat"].includes(k)) return false;

    // 2. If it's an insurance-specific field, hide it if not a subcategory
    if (subCategorySpecificFields.some(f => f.toLowerCase() === k)) {
      if (!isSubCategory) return false;
    }

    // 3. For subcategories, filter based on insurance type (Motor vs Life)
    if (isSubCategory) {
      // Check if it's a Motor or Life subcategory based on data presence
      const isLife = data?.halfLifePrice !== null && data?.halfLifePrice !== 0;
      const isMotor = data?.fullInsurancePercentage !== null && data?.fullInsurancePercentage !== 0;

      if (isLife && (k.includes("insurance") || k.includes("party"))) return false;
      if (isMotor && k.includes("life")) return false;
    }

    return true;
  };

  const renderValue = (key: string, value: any) => {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") {
      return (
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${value ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {value ? "Active" : "Inactive"}
        </span>
      );
    }
    if (isDate(value)) return new Date(value).toLocaleDateString();
    if (typeof value === "number") {
      if (key.toLowerCase().includes("percentage")) return `${value.toFixed(2)}%`;
      if (key.toLowerCase().includes("price")) return `${parseFloat(value.toString()).toLocaleString()} %`;
    }
    return String(value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dynamic Background Overlay */}
      <div
        className="absolute inset-0 bg-neutral-900/60 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      ></div>

      <div className="relative bg-white rounded-[2.5rem] shadow-2xl max-w-2xl w-full border border-neutral-200 overflow-hidden animate-scaleIn">
        {/* Header Decor */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-amber-500/10 via-amber-200/5 to-transparent -z-10"></div>

        {/* Header */}
        <div className="flex justify-between items-center p-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center border border-amber-200 shadow-inner">
              <Sparkles className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-neutral-800 tracking-tight">{title}</h2>
              <p className="text-sm text-neutral-500 font-medium">Detailed information and metrics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500 hover:bg-red-50 hover:text-red-500 transition-all duration-300 border border-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* content */}
        <div className="p-8 max-h-[75vh] overflow-y-auto custom-scrollbar space-y-8">
          {data ? (
            <>
              {/* Image Section if exists */}
              {data.imageUrl && (
                <div className="relative group rounded-3xl overflow-hidden shadow-lg border-4 border-white ring-1 ring-neutral-200">
                  <img
                    src={data.imageUrl.startsWith("http") ? data.imageUrl : `http://localhost:5150${data.imageUrl}`}
                    alt="Property Image"
                    className="w-full h-56 object-cover transform transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-white/90 backdrop-blur rounded-xl border border-neutral-200 flex items-center gap-2 shadow-sm font-semibold text-xs text-neutral-700">
                    <ImageIcon className="w-3 h-3 text-amber-600" />
                    Preview
                  </div>
                </div>
              )}

              {/* Data Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(data)
                  .filter(([key]) => filterSubCategoryFields(key))
                  .map(([key, value]) => (
                    <div
                      key={key}
                      className="group p-5 rounded-2xl bg-neutral-50 border border-neutral-100 hover:bg-white hover:shadow-md hover:border-amber-200 transition-all duration-300 flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2 text-neutral-500 mb-1">
                        <div className="w-7 h-7 bg-white rounded-lg border border-neutral-100 flex items-center justify-center group-hover:bg-amber-50 group-hover:border-amber-100 transition-colors">
                          <span className="text-amber-600">
                            {getFieldIcon(key)}
                          </span>
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                          {formatLabel(key)}
                        </span>
                      </div>
                      <div className="text-neutral-800 font-semibold text-base pl-1 break-words">
                        {renderValue(key, value)}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Special Badges for Insurance Types */}
              {isSubCategory && (
                <div className="pt-4 flex flex-wrap gap-3">
                  {data.fullInsurancePercentage > 0 && (
                    <div className="px-4 py-2 bg-amber-100 text-amber-700 rounded-2xl border border-amber-200 flex items-center gap-2 text-sm font-bold shadow-sm">
                      <Shield className="w-4 h-4" /> Motor Specialized
                    </div>
                  )}
                  {data.fullLifePrice > 0 && (
                    <div className="px-4 py-2 bg-red-100 text-red-700 rounded-2xl border border-red-200 flex items-center gap-2 text-sm font-bold shadow-sm">
                      <Heart className="w-4 h-4" /> Life Protection
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 flex flex-col items-center">
              <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10 text-neutral-300" />
              </div>
              <p className="text-neutral-400 font-medium text-lg italic">No details found for this record</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex justify-center">
          <div className="w-32 h-1.5 bg-neutral-200 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;

