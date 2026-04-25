
// import React, { useEffect, useState } from "react";
// import ReusableTable from "../../../../components/Tables/ReusableTable";
// import { TableRow, TableCell } from "@mui/material";
// import { getSubCategories, deleteSubCategory } from "../../../../api/Admin/Catagories/subCategoriesApi";
// import type { SubCategoryDto } from "../../../../api/Admin/Catagories/subCategoriesApi";
// import { getCategories } from "../../../../api/Admin/categoriesApi";
// import { FiEdit2, FiTrash, FiEye } from "react-icons/fi";
// import { FolderTree, Search } from "lucide-react";
// import AddButton from "../../../../reusable/UI/AddButton";
// import SearchBar from "../../../../reusable/UI/SearchBar";
// import Pagination from "../../../../reusable/UI/Pagination";

// interface Props {
//   onEdit: (id: string) => void;
//   onCreate: () => void;
//   onView: (id: string) => void;
//   refreshKey?: number;
// }

// const SubCategoryList: React.FC<Props> = ({ onEdit, onCreate, onView, refreshKey = 0 }) => {
//   const [subCategories, setSubCategories] = useState<SubCategoryDto[]>([]);
//   const [categories, setCategories] = useState<any[]>([]);
//   const [selectedParentId, setSelectedParentId] = useState<string>("");
//   const [loading, setLoading] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const perPage = 10;

//   // Fetch all categories for the dropdown
//   const fetchCategories = async () => {
//     try {
//       const data = await getCategories();
//       setCategories(data);
//     } catch (err) {
//       console.error("Failed to load categories", err);
//     }
//   };

//   // Fetch subcategories for the selected parent, or all if no parent is selected
//   const fetchSubCategories = async (parentId: string | null) => {
//     setLoading(true);
//     try {
//       if (parentId) {
//         const data = await getSubCategories(parentId);
//         // Enrich with parentId if backend doesn't return it
//         const enrichedData = data.map(s => ({ ...s, parentId: s.parentId || parentId }));
//         setSubCategories(enrichedData);
//       } else {
//         // Fetch subcategories for ALL categories
//         if (categories.length === 0) {
//           // If categories aren't loaded yet, we'll try again when they are
//           return;
//         }

//         const promises = categories.map((cat) =>
//           getSubCategories(cat.id).then(subs =>
//             subs.map(s => ({ ...s, parentId: s.parentId || cat.id }))
//           ).catch((err) => {
//             console.error(`Failed to load subcategories for ${cat.name}`, err);
//             return [];
//           })
//         );

//         const results = await Promise.all(promises);
//         const allSubCats = results.flat();

//         // Remove duplicates if any (though there shouldn't be)
//         const uniqueSubCats = Array.from(new Set(allSubCats.map(s => s.id)))
//           .map(id => allSubCats.find(s => s.id === id)!);

//         setSubCategories(uniqueSubCats);
//       }
//     } catch (err) {
//       console.error("Failed to load subcategories", err);
//       setSubCategories([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchCategories();
//   }, []);

//   useEffect(() => {
//     fetchSubCategories(selectedParentId || null);
//   }, [selectedParentId, refreshKey, categories]);

//   const handleDelete = async (id: string) => {
//     if (!window.confirm("Are you sure you want to delete this subcategory?")) return;
//     try {
//       await deleteSubCategory(id, false);
//       setSubCategories((prev) => prev.filter((s) => s.id !== id));
//       alert("Subcategory deleted successfully.");
//     } catch (err) {
//       console.error(err);
//       alert("Failed to delete subcategory.");
//     }
//   };

//   const getCategoryName = (parentId: string | null | undefined) => {
//     if (!parentId) return "N/A";
//     const category = categories.find(cat => cat.id?.toString().toLowerCase() === parentId.toString().toLowerCase());
//     return category ? category.name : "Unknown";
//   };

//   const filtered = subCategories.filter((s) =>
//     `${s.name} ${s.description} ${getCategoryName(s.parentId)}`
//       .toLowerCase()
//       .includes(searchTerm.toLowerCase())
//   );

//   const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
//   const startIndex = (currentPage - 1) * perPage;
//   const pageItems = filtered.slice(startIndex, startIndex + perPage);

//   const columns = [
//     { label: "Subcategory Name", key: "name" },
//     { label: "Description", key: "description" },
//     { label: "Parent Category", key: "parentCategory" },
//     { label: "Status", key: "isActive", align: "center" as const },
//     { label: "Created", key: "createdAt" },
//     { label: "Actions", key: "actions", align: "center" as const },
//   ];

//   return (
//     <>
//       {/* Header */}
//       <div className="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
//         <div>
//           <h2 className="text-3xl font-bold bg-gradient-to-r from-neutral-800 to-neutral-900 bg-clip-text text-transparent">
//             Subcategory Management
//           </h2>
//           <p className="text-neutral-600 mt-2">Manage all subcategories or filter by category</p>
//         </div>

//         <div className="flex items-center gap-4">
//           <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-neutral-200/50">
//             <FolderTree className="w-5 h-5 text-amber-600" />
//             <span className="text-neutral-700 font-medium">Subcategories</span>
//           </div>
//           <AddButton
//             label="Add Subcategory"
//             onClick={onCreate}
//           />
//         </div>
//       </div>

//       {/* Control Panel: Category Filter & Search */}
//       <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/50 mb-6">
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
//           {/* Category Filter */}
//           <div className="lg:col-span-1">
//             <label className="block text-sm font-semibold text-neutral-700 mb-2">
//               Filter by Category
//             </label>
//             <select
//               value={selectedParentId}
//               onChange={(e) => {
//                 setSelectedParentId(e.target.value);
//                 setCurrentPage(1);
//                 setSearchTerm("");
//               }}
//               className="w-full border border-neutral-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all outline-none bg-neutral-50"
//             >
//               <option value="">All Categories</option>
//               {categories.map((cat) => (
//                 <option key={cat.id} value={cat.id}>
//                   {cat.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Search Bar */}
//           <div className="lg:col-span-2 relative">
//             <label className="block text-sm font-semibold text-neutral-700 mb-2">
//               Search Subcategories
//             </label>
//             <div className="relative">
//               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
//               <SearchBar
//                 placeholder="Search by name, description, or category..."
//                 value={searchTerm}
//                 onChange={(v) => {
//                   setSearchTerm(v);
//                   setCurrentPage(1);
//                 }}
//               />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Table Section */}
//       <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden">
//         {loading ? (
//           <div className="flex flex-col justify-center items-center py-20 gap-4">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
//             <p className="text-neutral-500 font-medium italic">Loading subcategories...</p>
//           </div>
//         ) : (
//           <>
//             <ReusableTable
//               columns={columns}
//               data={pageItems}
//               renderRow={(row: SubCategoryDto) => (
//                 <TableRow key={row.id} className="hover:bg-amber-50/50 transition-colors border-b border-neutral-100 last:border-0">
//                   <TableCell className="py-4 px-6 font-semibold text-neutral-800">{row.name}</TableCell>
//                   <TableCell className="py-4 px-6 text-neutral-600 max-w-xs truncate">{row.description}</TableCell>
//                   <TableCell className="py-4 px-6">
//                     <span className="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-medium border border-neutral-200">
//                       {getCategoryName(row.parentId)}
//                     </span>
//                   </TableCell>


//                   <TableCell className="py-4 px-6 text-center">
//                     <span
//                       className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${row.isActive
//                         ? "bg-green-100 text-green-700 border border-green-200"
//                         : "bg-red-100 text-red-700 border border-red-200"
//                         }`}
//                     >
//                       {row.isActive ? "Active" : "Inactive"}
//                     </span>
//                   </TableCell>
//                   <TableCell className="py-4 px-6 text-neutral-500 text-sm">
//                     {new Date(row.createdAt).toLocaleDateString()}
//                   </TableCell>
//                   <TableCell className="py-4 px-6 text-center">
//                     <div className="flex justify-center gap-1.5">
//                       <button
//                         className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-100 transition-all shadow-sm"
//                         onClick={() => onEdit(row.id)}
//                         title="Edit subcategory"
//                       >
//                         <FiEdit2 className="w-4 h-4" />
//                       </button>

//                       <button
//                         className="p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 transition-all shadow-sm"
//                         onClick={() => onView(row.id)}
//                         title="View details"
//                       >
//                         <FiEye className="w-4 h-4" />
//                       </button>

//                       <button
//                         className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 transition-all shadow-sm"
//                         onClick={() => handleDelete(row.id)}
//                         title="Delete subcategory"
//                       >
//                         <FiTrash className="w-4 h-4" />
//                       </button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               )}
//             />

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="px-6 py-4 bg-neutral-50/50 border-t border-neutral-100">
//                 <Pagination
//                   currentPage={currentPage}
//                   totalPages={totalPages}
//                   onPageChange={setCurrentPage}
//                 />
//               </div>
//             )}
//           </>
//         )}

//         {/* Empty state */}
//         {!loading && filtered.length === 0 && (
//           <div className="text-center py-24 bg-neutral-50/20">
//             <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-amber-200 shadow-inner">
//               <FolderTree className="w-8 h-8 text-amber-600" />
//             </div>
//             <h3 className="text-xl font-bold text-neutral-800 mb-2">No Subcategories Found</h3>
//             <p className="text-neutral-500 max-w-sm mx-auto">
//               {searchTerm
//                 ? `We couldn't find any results matching "${searchTerm}". Try a different search term.`
//                 : selectedParentId
//                   ? "This category doesn't have any subcategories yet. Click 'Add Subcategory' to create one."
//                   : "Start by adding your first subcategory using the button above."}
//             </p>
//           </div>
//         )}
//       </div>
//     </>
//   );
// };

// export default SubCategoryList;



import React, { useEffect, useState } from "react";
import ReusableTable from "../../../../components/Tables/ReusableTable";
import { TableRow, TableCell } from "@mui/material";
import { getSubCategories, deleteSubCategory } from "../../../../api/Admin/Catagories/subCategoriesApi";
import type { SubCategoryDto } from "../../../../api/Admin/Catagories/subCategoriesApi";
import { getCategories } from "../../../../api/Admin/categoriesApi";
import { FiEdit2, FiTrash, FiEye } from "react-icons/fi";
import { FolderTree, Search } from "lucide-react";
import AddButton from "../../../../reusable/UI/AddButton";
import SearchBar from "../../../../reusable/UI/SearchBar";
import Pagination from "../../../../reusable/UI/Pagination";

interface Props {
  onEdit: (id: string) => void;
  onCreate: () => void;
  onView: (id: string) => void;
  refreshKey?: number;
}

const SubCategoryList: React.FC<Props> = ({ onEdit, onCreate, onView, refreshKey = 0 }) => {
  const [subCategories, setSubCategories] = useState<SubCategoryDto[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  // Fetch all categories for the dropdown
  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  // Fetch subcategories for the selected parent, or all if no parent is selected
  const fetchSubCategories = async (parentId: string | null) => {
    setLoading(true);
    try {
      if (parentId) {
        const data = await getSubCategories(parentId);
        // Enrich with parentId if backend doesn't return it
        const enrichedData = data.map(s => ({ ...s, parentId: s.parentId || parentId }));
        setSubCategories(enrichedData);
      } else {
        // Fetch subcategories for ALL categories
        if (categories.length === 0) {
          // If categories aren't loaded yet, we'll try again when they are
          return;
        }

        const promises = categories.map((cat) =>
          getSubCategories(cat.id).then(subs =>
            subs.map(s => ({ ...s, parentId: s.parentId || cat.id }))
          ).catch((err) => {
            console.error(`Failed to load subcategories for ${cat.name}`, err);
            return [];
          })
        );

        const results = await Promise.all(promises);
        const allSubCats = results.flat();

        // Remove duplicates if any (though there shouldn't be)
        const uniqueSubCats = Array.from(new Set(allSubCats.map(s => s.id)))
          .map(id => allSubCats.find(s => s.id === id)!);

        setSubCategories(uniqueSubCats);
      }
    } catch (err) {
      console.error("Failed to load subcategories", err);
      setSubCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchSubCategories(selectedParentId || null);
  }, [selectedParentId, refreshKey, categories]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this subcategory?")) return;
    try {
      await deleteSubCategory(id, false);
      setSubCategories((prev) => prev.filter((s) => s.id !== id));
      alert("Subcategory deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete subcategory.");
    }
  };

  const getCategoryName = (parentId: string | null | undefined) => {
    if (!parentId) return "N/A";
    const category = categories.find(cat => cat.id?.toString().toLowerCase() === parentId.toString().toLowerCase());
    return category ? category.name : "Unknown";
  };

  const filtered = subCategories.filter((s) =>
    `${s.name} ${s.description} ${getCategoryName(s.parentId)}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const startIndex = (currentPage - 1) * perPage;
  const pageItems = filtered.slice(startIndex, startIndex + perPage);

  const columns = [
    { label: "Subcategory Name", key: "name" },
    { label: "Description", key: "description" },
    { label: "Parent Category", key: "parentCategory" },
    { label: "Status", key: "isActive", align: "center" as const },
    { label: "Created", key: "createdAt" },
    { label: "Actions", key: "actions", align: "center" as const },
  ];

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-neutral-800 to-neutral-900 bg-clip-text text-transparent">
            Subcategory Management
          </h2>
          <p className="text-neutral-600 mt-2">Manage all subcategories or filter by category</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-neutral-200/50">
            <FolderTree className="w-5 h-5 text-amber-600" />
            <span className="text-neutral-700 font-medium">Subcategories</span>
          </div>
          <AddButton
            label="Add Subcategory"
            onClick={onCreate}
          />
        </div>
      </div>

      {/* Control Panel: Category Filter & Search */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/50 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
          {/* Category Filter */}
          <div className="lg:col-span-1">
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Filter by Category
            </label>
            <select
              value={selectedParentId}
              onChange={(e) => {
                setSelectedParentId(e.target.value);
                setCurrentPage(1);
                setSearchTerm("");
              }}
              className="w-full border border-neutral-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all outline-none bg-neutral-50"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Bar */}
          <div className="lg:col-span-2 relative">
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Search Subcategories
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <SearchBar
                placeholder="Search by name, description, or category..."
                value={searchTerm}
                onChange={(v) => {
                  setSearchTerm(v);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
            <p className="text-neutral-500 font-medium italic">Loading subcategories...</p>
          </div>
        ) : (
          <>
            <ReusableTable
              columns={columns}
              data={pageItems}
              renderRow={(row: SubCategoryDto) => (
                <TableRow key={row.id} className="hover:bg-amber-50/50 transition-colors border-b border-neutral-100 last:border-0">
                  <TableCell className="py-4 px-6 font-semibold text-neutral-800">{row.name}</TableCell>
                  <TableCell className="py-4 px-6 text-neutral-600 max-w-xs truncate">{row.description}</TableCell>
                  <TableCell className="py-4 px-6">
                    <span className="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-medium border border-neutral-200">
                      {getCategoryName(row.parentId)}
                    </span>
                  </TableCell>


                  <TableCell className="py-4 px-6 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${row.isActive
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : "bg-red-100 text-red-700 border border-red-200"
                        }`}
                    >
                      {row.isActive ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 px-6 text-neutral-500 text-sm">
                    {new Date(row.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4 px-6 text-center">
                    <div className="flex justify-center gap-1.5">
                      <button
                        className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-100 transition-all shadow-sm"
                        onClick={() => onEdit(row.id)}
                        title="Edit subcategory"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </button>

                      <button
                        className="p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 transition-all shadow-sm"
                        onClick={() => onView(row.id)}
                        title="View details"
                      >
                        <FiEye className="w-4 h-4" />
                      </button>

                      <button
                        className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 transition-all shadow-sm"
                        onClick={() => handleDelete(row.id)}
                        title="Delete subcategory"
                      >
                        <FiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 bg-neutral-50/50 border-t border-neutral-100">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-24 bg-neutral-50/20">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-amber-200 shadow-inner">
              <FolderTree className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-bold text-neutral-800 mb-2">No Subcategories Found</h3>
            <p className="text-neutral-500 max-w-sm mx-auto">
              {searchTerm
                ? `We couldn't find any results matching "${searchTerm}". Try a different search term.`
                : selectedParentId
                  ? "This category doesn't have any subcategories yet. Click 'Add Subcategory' to create one."
                  : "Start by adding your first subcategory using the button above."}
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default SubCategoryList;
