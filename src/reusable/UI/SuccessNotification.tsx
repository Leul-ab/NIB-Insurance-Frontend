import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';

interface SuccessNotificationProps {
    isOpen: boolean;
    onClose: () => void;
    message: string;
    duration?: number;
}

const SuccessNotification: React.FC<SuccessNotificationProps> = ({
    isOpen,
    onClose,
    message,
    duration = 4000
}) => {
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose, duration]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed top-6 right-6 z-[9999] pointer-events-none">
                    <motion.div
                        initial={{ opacity: 0, x: 50, scale: 0.9, y: -20 }}
                        animate={{ opacity: 1, x: 0, scale: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20, scale: 0.95, transition: { duration: 0.2 } }}
                        className="pointer-events-auto relative group"
                    >
                        {/* Glossy Background with Amber Glow */}
                        <div className="relative overflow-hidden bg-white/90 backdrop-blur-xl border border-amber-500/20 rounded-2xl shadow-[0_20px_50px_rgba(251,191,36,0.15)] p-5 pr-12 min-w-[320px] max-w-[400px]">

                            {/* Animated Progress Bar at bottom */}
                            <motion.div
                                initial={{ width: "100%" }}
                                animate={{ width: "0%" }}
                                transition={{ duration: duration / 1000, ease: "linear" }}
                                className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-amber-400 to-amber-600 opacity-60"
                            />

                            <div className="flex items-start gap-4">
                                {/* Checkmark Animation Layer */}
                                <div className="relative flex-shrink-0">
                                    <motion.div
                                        initial={{ scale: 0, rotate: -45 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 260,
                                            damping: 20,
                                            delay: 0.1
                                        }}
                                        className="bg-gradient-to-br from-amber-500 to-amber-600 p-2 rounded-xl shadow-lg shadow-amber-500/20"
                                    >
                                        <CheckCircle2 className="w-6 h-6 text-white" />
                                    </motion.div>

                                    {/* Subtle pulsing ring */}
                                    <motion.div
                                        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 border-2 border-amber-500 rounded-xl"
                                    />
                                </div>

                                <div className="flex-1 pt-0.5">
                                    <motion.h4
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-amber-900 font-bold text-lg leading-tight"
                                    >
                                        Success!
                                    </motion.h4>
                                    <motion.p
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="text-amber-800/80 text-sm mt-1 font-medium"
                                    >
                                        {message}
                                    </motion.p>
                                </div>
                            </div>

                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 text-amber-900/40 hover:text-amber-900 transition-colors p-1"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SuccessNotification;
