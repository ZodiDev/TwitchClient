
import { X } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useAuthStore } from '../../store/useAuthStore';

interface SettingsModalProps {
    onClose: () => void;
}

export const SettingsModal = ({ onClose }: SettingsModalProps) => {
    const { user } = useAuthStore();
    const { getSettings, updateSettings } = useSettingsStore();
    const settings = getSettings(user?.id || 'default');

    const handleToggle = (key: keyof typeof settings) => {
        updateSettings(user?.id || 'default', { [key]: !settings[key] });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-[#18181b] border border-[#2d2d2d] rounded-lg shadow-2xl w-full max-w-md overflow-hidden">
                <div className="p-4 border-b border-[#2d2d2d] flex justify-between items-center bg-[#1f1f23]">
                    <h2 className="font-bold text-white text-lg">Chat Settings</h2>
                    <button onClick={onClose} className="text-neutral-400 hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-4 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {/* Appearance */}
                    <section>
                        <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Appearance</h3>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-white">Alternating Background</p>
                                    <p className="text-xs text-neutral-400">Distinguish between messages</p>
                                </div>
                                <button 
                                    onClick={() => handleToggle('alternatingBackground')}
                                    className={`w-11 h-6 rounded-full transition-colors relative ${settings.alternatingBackground ? 'bg-[#9146ff]' : 'bg-[#35353b]'}`}
                                >
                                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.alternatingBackground ? 'translate-x-5' : '0'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-white">Show Timestamps</p>
                                    <p className="text-xs text-neutral-400">Display time next to messages</p>
                                </div>
                                <button 
                                    onClick={() => handleToggle('showTimestamps')}
                                    className={`w-11 h-6 rounded-full transition-colors relative ${settings.showTimestamps ? 'bg-[#9146ff]' : 'bg-[#35353b]'}`}
                                >
                                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.showTimestamps ? 'translate-x-5' : '0'}`} />
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-white">Force Highest Quality</p>
                                    <p className="text-xs text-neutral-400">Always select source resolution</p>
                                </div>
                                <button 
                                    onClick={() => handleToggle('forceHighestQuality')}
                                    className={`w-11 h-6 rounded-full transition-colors relative ${settings.forceHighestQuality ? 'bg-[#9146ff]' : 'bg-[#35353b]'}`}
                                >
                                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.forceHighestQuality ? 'translate-x-5' : '0'}`} />
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Chat Text Size */}
                    <section>
                        <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Chat Text Size</h3>
                        <div className="grid grid-cols-4 gap-2">
                            {[
                                { label: 'Small', value: 12 },
                                { label: 'Default', value: 13 },
                                { label: 'Medium', value: 14 },
                                { label: 'Large', value: 16 }
                            ].map((size) => (
                                <button
                                    key={size.value}
                                    onClick={() => updateSettings(user?.id || 'default', { fontSize: size.value })}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        settings.fontSize === size.value
                                            ? 'bg-[#9146ff] text-white'
                                            : 'bg-[#35353b] text-neutral-400 hover:text-white hover:bg-[#3f3f46]'
                                    }`}
                                >
                                    {size.label}
                                </button>
                            ))}
                        </div>
                    </section>


                </div>

                <div className="p-4 border-t border-[#2d2d2d] bg-[#1f1f23]/50 flex justify-end">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 bg-[#9146ff] hover:bg-[#7d32e6] text-white font-semibold rounded-md text-sm transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};
