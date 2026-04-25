import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Newspaper,
    Send,
    ArrowLeft,
    CheckCircle,
    ErrorOutline,
    CloudUpload
} from '@mui/icons-material';
import { createNews, type CreateNewsRequest } from '../../../api/Manager/postNews/News';

const ManagerNewsPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const requestData: CreateNewsRequest = {
                title,
                content,
                image: image || undefined
            };

            await createNews(requestData);
            setSuccess(true);
            setTitle('');
            setContent('');
            setImage(null);
            setImagePreview(null);

            // Optionally navigate back or reset form
            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('Failed to post news:', err);
            setError('Failed to post news. Please try again.');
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
                            <Newspaper className="text-amber-600" fontSize="large" />
                            Post News
                        </h1>
                        <p className="text-neutral-600 mt-1">
                            Share latest news and updates.
                        </p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/50 overflow-hidden">
                    <div className="p-8">
                        {success && (
                            <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center text-green-700">
                                <CheckCircle className="mr-3" />
                                <p className="font-medium">News posted successfully!</p>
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
                                    News Headline
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    placeholder="e.g., Company Achievement"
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
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    required
                                    rows={8}
                                    placeholder="Write the full news story here..."
                                    className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none resize-none"
                                />
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-semibold text-neutral-700 mb-2">
                                    Feature Image (Optional)
                                </label>
                                <div className={`
                                    border-2 border-dashed rounded-xl p-6 transition-colors text-center cursor-pointer
                                    ${imagePreview ? 'border-amber-500 bg-amber-50' : 'border-neutral-300 hover:border-amber-400 hover:bg-amber-50/50'}
                                `}>
                                    <input
                                        type="file"
                                        id="image"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                    <label htmlFor="image" className="cursor-pointer">
                                        {imagePreview ? (
                                            <div className="relative">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="max-h-64 mx-auto rounded-lg shadow-sm"
                                                />
                                                <div className="mt-2 text-sm text-amber-700 font-medium">
                                                    Click to change image
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center py-4">
                                                <CloudUpload className="w-12 h-12 text-neutral-400 mb-3" />
                                                <p className="text-neutral-600 font-medium">
                                                    Click to upload an image
                                                </p>
                                                <p className="text-xs text-neutral-500 mt-1">
                                                    SVG, PNG, JPG or GIF (max. 800x400px)
                                                </p>
                                            </div>
                                        )}
                                    </label>
                                </div>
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
                                            Post News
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

export default ManagerNewsPage;
