import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { changePasswordByRole } from "../../api/common/ChangePasswordApi";
import { FiLock, FiCheck, FiAlertCircle, FiShield, FiKey, FiArrowRight } from "react-icons/fi";
import logo from "../../assets/bee-logo.png";

const LogedinchangePassword: React.FC = () => {
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
            setError("Please fill in all security fields.");
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError("The new passwords do not match.");
            return;
        }

        if (formData.newPassword.length < 6) {
            setError("Security requirement: Password must be at least 6 characters.");
            return;
        }

        if (formData.currentPassword === formData.newPassword) {
            setError("New password cannot be identical to your current one.");
            return;
        }

        try {
            setLoading(true);

            if (user) {
                await changePasswordByRole(user.role, {
                    currentPassword: formData.currentPassword,
                    newPassword: formData.newPassword,
                    confirmPassword: formData.confirmPassword,
                });

                localStorage.setItem(`password_changed_${user.id}`, "true");
                setSuccess("Your account is now secure. Password updated!");

                setFormData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                });
            }

        } catch (err: any) {
            console.error("Security Update Error:", err);
            let msg = "Unable to process security update";

            if (err.response?.data) {
                if (typeof err.response.data === "string") {
                    msg = err.response.data;
                    if (msg.includes("System.Exception:")) {
                        msg = msg.split("System.Exception:")[1].trim();
                    }
                    if (msg.includes(" at ")) {
                        msg = msg.split(" at ")[0].trim();
                    }
                } else if (err.response.data.message) {
                    msg = err.response.data.message;
                } else if (err.response.data.error) {
                    msg = err.response.data.error;
                }
            } else if (err.message) {
                msg = err.message;
            }

            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full h-full p-4 lg:p-8 animate-in fade-in duration-500">
            <div className="max-w-4xl mx-auto relative group">
                {/* Decorative depth elements for dashboard context */}
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-[2rem] blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

                <div className="relative bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] border border-white/60 overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[450px]">

                        {/* Sidebar - Integrated Premium Frost */}
                        <div className="lg:col-span-4 bg-gradient-to-tr from-amber-600/90 to-yellow-500/80 p-8 text-white flex flex-col justify-between relative overflow-hidden">
                            <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>

                            <div className="relative">
                                <div className="flex items-center gap-2 mb-8">
                                    <div className="bg-white p-2 rounded-xl shadow-lg">
                                        <img src={logo} alt="Logo" className="h-5 w-5 object-contain" />
                                    </div>
                                    <span className="font-bold text-base tracking-tight uppercase">Bee Security</span>
                                </div>

                                <div className="space-y-6 mt-8">
                                    <div>
                                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-6 border border-white/30 shadow-inner">
                                            <FiShield className="w-6 h-6 text-white" />
                                        </div>
                                        <h1 className="text-xl lg:text-2xl font-black tracking-tight mb-4 leading-tight">
                                            Account Security
                                        </h1>
                                        <p className="text-white/80 text-sm font-medium leading-relaxed">
                                            Reinforce your account's perimeter with a sophisticated credentials synchronization.
                                        </p>
                                    </div>

                                    <div className="pt-4 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <FiCheck className="text-white shrink-0 text-xs" />
                                            <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">6+ Characters</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <FiCheck className="text-white shrink-0 text-xs" />
                                            <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">Unique Logic</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="relative mt-auto pt-6 text-white/50 text-[10px] font-bold tracking-widest uppercase">
                                Hive Protected System
                            </div>
                        </div>

                        {/* Form Section - Dashboard Fit */}
                        <div className="lg:col-span-8 bg-white/40 p-8 lg:p-12 flex flex-col justify-center">
                            <div className="mb-10">
                                <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[9px] font-bold uppercase tracking-widest border border-amber-100 mb-4">
                                    <div className="w-1 h-1 rounded-full bg-amber-500 animate-pulse"></div>
                                    Security Update Protocol
                                </div>
                                <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight italic">
                                    UPDATE SECURITY
                                </h2>
                                <p className="text-gray-400 font-medium text-xs">
                                    Synchronize your session credentials with our secure encrypted exchange.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-5">
                                    {/* Current Password */}
                                    <div className="group">
                                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1 group-focus-within:text-amber-600 transition-colors">
                                            Current Access Key
                                        </label>
                                        <div className="relative">
                                            <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors" />
                                            <input
                                                name="currentPassword"
                                                type="password"
                                                value={formData.currentPassword}
                                                onChange={handleChange}
                                                placeholder="••••••••"
                                                className="w-full pl-11 pr-4 py-3 bg-gray-50/50 border-2 border-gray-100/50 rounded-xl focus:ring-0 focus:border-amber-500/50 focus:bg-white transition-all outline-none text-gray-900 font-mono text-lg tracking-[0.2em]"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* New Password */}
                                        <div className="group">
                                            <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1 group-focus-within:text-amber-600 transition-colors">
                                                New Encryption
                                            </label>
                                            <div className="relative">
                                                <FiKey className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors" />
                                                <input
                                                    name="newPassword"
                                                    type="password"
                                                    value={formData.newPassword}
                                                    onChange={handleChange}
                                                    placeholder="••••••"
                                                    className="w-full pl-11 pr-4 py-3 bg-gray-50/50 border-2 border-gray-100/50 rounded-xl focus:ring-0 focus:border-amber-500/50 focus:bg-white transition-all outline-none text-gray-900 font-mono text-lg tracking-[0.2em]"
                                                    required
                                                    minLength={6}
                                                />
                                            </div>
                                        </div>

                                        {/* Confirm Password */}
                                        <div className="group">
                                            <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1 group-focus-within:text-amber-600 transition-colors">
                                                Verify Encryption
                                            </label>
                                            <div className="relative">
                                                <FiCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-amber-500 transition-colors" />
                                                <input
                                                    name="confirmPassword"
                                                    type="password"
                                                    value={formData.confirmPassword}
                                                    onChange={handleChange}
                                                    placeholder="••••••"
                                                    className="w-full pl-11 pr-4 py-3 bg-gray-50/50 border-2 border-gray-100/50 rounded-xl focus:ring-0 focus:border-amber-500/50 focus:bg-white transition-all outline-none text-gray-900 font-mono text-lg tracking-[0.2em]"
                                                    required
                                                    minLength={6}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Status Messages */}
                                {error && (
                                    <div className="flex items-center gap-3 text-red-600 bg-red-50/50 p-3 rounded-xl border border-red-100/50 backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                                        <FiAlertCircle className="shrink-0 text-sm" />
                                        <div>
                                            <h4 className="text-[8px] font-black uppercase tracking-widest opacity-70">Update Failed</h4>
                                            <p className="text-[11px] font-bold">{error}</p>
                                        </div>
                                    </div>
                                )}

                                {success && (
                                    <div className="flex items-center gap-3 text-emerald-600 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50 backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                                        <FiCheck className="shrink-0 text-sm" />
                                        <div>
                                            <h4 className="text-[8px] font-black uppercase tracking-widest opacity-70">Success</h4>
                                            <p className="text-[11px] font-bold">{success}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="pt-6 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading || !!success}
                                        className="w-full sm:w-auto px-10 py-3 bg-gradient-to-r from-gray-900 to-amber-900 hover:from-amber-600 hover:to-yellow-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xl shadow-amber-900/30 hover:shadow-amber-500/40 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                                    >
                                        {loading ? (
                                            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        ) : (
                                            <>
                                                <span>Synchronize Credentials</span>
                                                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogedinchangePassword;
