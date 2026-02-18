import { ArrowUp, ArrowDown } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function StatCard({ title, value, icon: Icon, color, index }) {
    // Define color variants for backgrounds
    const variants = {
        'text-indigo-600': 'from-indigo-500 to-blue-500',
        'text-green-600': 'from-emerald-500 to-green-500',
        'text-yellow-600': 'from-yellow-400 to-orange-500',
        'text-blue-600': 'from-cyan-500 to-blue-500',
    };

    const bgGradient = variants[color] || 'from-gray-500 to-gray-600';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={clsx(
                "relative overflow-hidden rounded-2xl shadow-lg text-white bg-gradient-to-br",
                bgGradient
            )}
        >
            <div className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-white/80">{title}</p>
                        <p className="text-3xl font-bold mt-2">{value}</p>
                    </div>
                    <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                        <Icon className="h-6 w-6 text-white" />
                    </div>
                </div>
                <div className="mt-4">
                    <div className="w-full bg-black/10 h-1.5 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "70%" }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className="h-full bg-white/50"
                        />
                    </div>
                </div>
            </div>
            {/* Decorative circles */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />
            <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-black/5 rounded-full blur-xl" />
        </motion.div>
    );
}
