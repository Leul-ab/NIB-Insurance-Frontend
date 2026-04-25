import React, { useState } from "react";
import { Check, Camera, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "../../reusable/UI/button";
import { Avatar, AvatarImage, AvatarFallback } from "../../reusable/UI/Avatar";
import type { ActorProfile } from "../../type/BaseProfile";
import { updateClientProfile } from "../../api/Coustomer/myprofile/profileApi";

interface ProfileEditProps {
    profile: ActorProfile;
    onBack: () => void;
    onSaveSuccess: (updatedProfile: ActorProfile) => void;
}

const ProfileEdit = ({ profile, onBack, onSaveSuccess }: ProfileEditProps) => {
    const [formData, setFormData] = useState({
        FirstName: profile.firstName || "",
        FatherName: profile.fatherName || "",
        GrandFatherName: profile.grandFatherName || "",
        DateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.split("T")[0] : "",
        Gender: profile.gender || "Male",
        Email: profile.email || "",
        PhoneNumber: profile.phoneNumber || "",
        Region: profile.region || "",
        City: profile.city || "",
        SubCity: profile.subCity || "",
        NationalIdOrPassport: profile.nationalIdOrPassport || "",
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(
        profile.passportOrNationalIdImageUrl ? `http://localhost:5150${profile.passportOrNationalIdImageUrl}` : null
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const data = new FormData();
            data.append("Id", profile.id); // Add Id just in case the backend needs it to identify the record
            Object.entries(formData).forEach(([key, value]) => {
                if (key === "DateOfBirth" && value) {
                    data.append(key, new Date(value).toISOString());
                } else {
                    data.append(key, value);
                }
            });

            if (imageFile) {
                data.append("PassportOrNationalIdImage", imageFile);
            }

            await updateClientProfile(data);

            onSaveSuccess({
                ...profile,
                firstName: formData.FirstName,
                fatherName: formData.FatherName,
                grandFatherName: formData.GrandFatherName,
                dateOfBirth: new Date(formData.DateOfBirth).toISOString(),
                gender: formData.Gender,
                email: formData.Email,
                phoneNumber: formData.PhoneNumber,
                region: formData.Region,
                city: formData.City,
                subCity: formData.SubCity,
                nationalIdOrPassport: formData.NationalIdOrPassport,
            });
        } catch (err: any) {
            console.error("Failed to update profile:", err);
            if (err.response?.data?.errors) {
                console.error("Validation errors:", err.response.data.errors);
            }
            setError(err.response?.data?.message || err.response?.data?.title || "Failed to update profile. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const initials = `${formData.FirstName[0] || ""}${formData.FatherName[0] || ""}`.toUpperCase();

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-amber-50 honeycomb-pattern pb-12">
            <div className="container max-w-4xl py-10 px-4 md:px-6">
                <div className="mb-6">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-yellow-700 hover:text-yellow-800 transition-colors font-medium"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Profile
                    </button>
                </div>

                <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-yellow-200 overflow-hidden">
                    <div className="p-6 md:p-8 border-b border-yellow-100 bg-gradient-to-r from-yellow-50/50 to-amber-50/50">
                        <h1 className="text-2xl font-serif font-bold text-gray-900">Edit Your Profile</h1>
                        <p className="text-gray-600 mt-1">Update your personal information and ID documents.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700 text-sm rounded-r-lg">
                                {error}
                            </div>
                        )}

                        <div className="flex flex-col md:flex-row gap-8">
                            {/* Profile Image Section */}
                            <div className="flex flex-col items-center gap-4">
                                <div className="relative group">
                                    <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
                                        <AvatarImage src={previewUrl || ""} />
                                        <AvatarFallback className="bg-yellow-100 text-yellow-700 text-4xl font-semibold">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <label
                                        htmlFor="id-image-upload"
                                        className="absolute bottom-1 right-1 h-10 w-10 rounded-full bg-yellow-500 text-white flex items-center justify-center shadow-lg hover:bg-yellow-600 transition-all cursor-pointer hover:scale-110 active:scale-95"
                                    >
                                        <Camera className="h-5 w-5" />
                                    </label>
                                    <input
                                        id="id-image-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 text-center max-w-[150px]">
                                    Upload a clear image of your National ID or Passport
                                </p>
                            </div>

                            {/* Form Fields Section */}
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">First Name</label>
                                    <input
                                        type="text"
                                        name="FirstName"
                                        value={formData.FirstName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                        placeholder="Enter first name"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Father Name</label>
                                    <input
                                        type="text"
                                        name="FatherName"
                                        value={formData.FatherName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                        placeholder="Enter father name"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Grandfather Name</label>
                                    <input
                                        type="text"
                                        name="GrandFatherName"
                                        value={formData.GrandFatherName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                        placeholder="Enter grandfather name"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Gender</label>
                                    <select
                                        name="Gender"
                                        value={formData.Gender}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">Date of Birth</label>
                                    <input
                                        type="date"
                                        name="DateOfBirth"
                                        value={formData.DateOfBirth}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700">National ID / Passport</label>
                                    <input
                                        type="text"
                                        name="NationalIdOrPassport"
                                        value={formData.NationalIdOrPassport}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                        placeholder="e.g. AB123456"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-yellow-100 w-full" />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Email Address</label>
                                <input
                                    type="email"
                                    name="Email"
                                    value={formData.Email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    placeholder="email@example.com"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Phone Number</label>
                                <input
                                    type="tel"
                                    name="PhoneNumber"
                                    value={formData.PhoneNumber}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    placeholder="+251..."
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Region</label>
                                <input
                                    type="text"
                                    name="Region"
                                    value={formData.Region}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    placeholder="Enter region"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">City</label>
                                <input
                                    type="text"
                                    name="City"
                                    value={formData.City}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    placeholder="Enter city"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Sub City</label>
                                <input
                                    type="text"
                                    name="SubCity"
                                    value={formData.SubCity}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none transition-all bg-white/50"
                                    placeholder="Enter sub city"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onBack}
                                className="flex-1 rounded-xl h-12 border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="honey"
                                disabled={loading}
                                className="flex-1 rounded-xl h-12 shadow-md hover:shadow-lg transition-all"
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Updating...
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Check className="h-4 w-4" />
                                        Save Changes
                                    </div>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProfileEdit;
