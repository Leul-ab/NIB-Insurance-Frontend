import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Campaign,
    Send,
    ArrowLeft,
    CheckCircle,
    ErrorOutline
} from '@mui/icons-material';
import { createStaffAnnouncement, type CreateStaffAnnouncementRequest } from '../../../api/Announcment/postAnno/StaffAnnouncementApi';

const ManagerAnnouncementPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState<CreateStaffAnnouncementRequest>({
        title: '',
        content: '',
        systemWide: false
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: checked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            await createStaffAnnouncement(formData);
            setSuccess(true);
            setFormData({
                title: '',
                content: '',
                systemWide: false
            });
            // Optionally navigate back or reset form
            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('Failed to post announcement:', err);
            setError('Failed to post announcement. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50/50 to-yellow-50/50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center mb-8">
                    <button
                        onClick={() => navigate(-1)}
                        className="mr-4 p-2 rounded-full hover:bg-amber-100/50 transition-colors text-amber-800"
                    >
                        <ArrowLeft />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-neutral-800 flex items-center gap-2">
                            <Campaign className="text-amber-600" fontSize="large" />
                            Post Announcement
                        </h1>
                        <p className="text-neutral-600 mt-1">
                            Create a new announcement for staff members.
                        </p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden">
                    <div className="p-8">
                        {success && (
                            <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center text-green-700">
                                <CheckCircle className="mr-3" />
                                <p className="font-medium">Announcement posted successfully!</p>
                            </div>
                        )}

                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center text-red-700">
                                <ErrorOutline className="mr-3" />
                                <p className="font-medium">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Title */}
                            <div>
                                <label htmlFor="title" className="block text-sm font-semibold text-neutral-700 mb-2">
                                    Announcement Title
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., Important System Update"
                                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none"
                                />
                            </div>

                            {/* Content */}
                            <div>
                                <label htmlFor="content" className="block text-sm font-semibold text-neutral-700 mb-2">
                                    Content
                                </label>
                                <textarea
                                    id="content"
                                    name="content"
                                    value={formData.content}
                                    onChange={handleChange}
                                    required
                                    rows={6}
                                    placeholder="Write the details of your announcement here..."
                                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none resize-none"
                                />
                            </div>

                            {/* Options */}
                            <div className="flex items-center space-x-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                                <input
                                    type="checkbox"
                                    id="systemWide"
                                    name="systemWide"
                                    checked={formData.systemWide}
                                    onChange={handleCheckboxChange}
                                    className="w-5 h-5 text-amber-600 rounded focus:ring-amber-500 border-gray-300"
                                />
                                <label htmlFor="systemWide" className="text-neutral-700 font-medium cursor-pointer">
                                    System-wide Announcement
                                    <p className="text-xs text-neutral-500 font-normal mt-0.5">
                                        If checked, this announcement will be visible to all staff across departments.
                                    </p>
                                </label>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-end pt-4 border-t border-neutral-100">
                                <button
                                    type="button"
                                    onClick={() => navigate(-1)}
                                    className="px-6 py-2.5 rounded-xl text-neutral-600 hover:bg-neutral-100 transition-colors font-medium mr-4"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`
                    flex items-center px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold shadow-lg shadow-amber-500/30
                    hover:from-amber-600 hover:to-amber-700 transform hover:-translate-y-0.5 transition-all
                    ${loading ? 'opacity-70 cursor-not-allowed' : ''}
                  `}
                                >
                                    {loading ? (
                                        <span className="flex items-center">
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Posting...
                                        </span>
                                    ) : (
                                        <>
                                            <Send className="w-5 h-5 mr-2" />
                                            Post Announcement
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManagerAnnouncementPage;
