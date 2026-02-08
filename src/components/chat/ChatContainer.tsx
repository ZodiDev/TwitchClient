import { useEffect, useRef, useState } from 'react';
import { useChat } from '../../hooks/useChat';
import { Send, Settings, User, Trash2, Clock, Ban, Pause, Play, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { parseMessage } from '../../utils/chatParser';
import { useSettingsStore } from '../../store/useSettingsStore';
import { handleTabCompletion } from '../../utils/tabCompletion';
import { SettingsModal } from '../ui/SettingsModal';

export const ChatContainer = ({ channel }: { channel: string }) => {
    const { messages, sendMessage, customEmotes, isMod, deleteMessage, timeoutUser, banUser, badges, allEmotes } = useChat(channel);
    const [input, setInput] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);
    const { user } = useAuthStore();
    const settings = useSettingsStore(state => state.getSettings(user?.id || 'default'));

    const { fontSize, lineHeight, alternatingBackground } = settings;
    const [showSettings, setShowSettings] = useState(false);
    const [shortcutsDisabled, setShortcutsDisabled] = useState(false);
    
    // Tab Completion State
    const [completionState, setCompletionState] = useState({
        active: false,
        index: 0,
        originalWord: '',
        matches: [] as string[]
    });

    // Handle Iframe Focus / Shortcuts Disabled
    useEffect(() => {
        const handleBlur = () => {
            // Check if focus moved to an iframe (e.g. Twitch player)
            if (document.activeElement instanceof HTMLIFrameElement) {
                setShortcutsDisabled(true);
            }
        };

        const handleFocus = () => {
             setShortcutsDisabled(false);
        };

        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);

        return () => {
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    // Shift Key Listener for Pausing
    // Logic handled by the other useEffect below, removing this block to fix linter errors.

    // Refactored State for clarity
    const [isShiftHeld, setIsShiftHeld] = useState(false);
    const [isManualPaused, setIsManualPaused] = useState(false);
    
    const isPaused = isShiftHeld || isManualPaused;

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Shift' && !shortcutsDisabled) {
                setIsShiftHeld(true);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'Shift') {
                setIsShiftHeld(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown, { capture: true });
        window.addEventListener('keyup', handleKeyUp, { capture: true });

        return () => {
            window.removeEventListener('keydown', handleKeyDown, { capture: true });
            window.removeEventListener('keyup', handleKeyUp, { capture: true });
        };
    }, [shortcutsDisabled]);

    // Auto-scroll
    useEffect(() => {
        if (scrollRef.current && !isPaused) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, fontSize, lineHeight, isPaused]); 

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            sendMessage(input);
            setInput('');
            setCompletionState(prev => ({ ...prev, active: false }));
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const cursorPos = (e.target as HTMLInputElement).selectionStart || 0;
            
            const result = handleTabCompletion(
                input,
                cursorPos,
                allEmotes,
                completionState
            );
            
            setInput(result.newValue);
            setCompletionState(result.newState);
            
            requestAnimationFrame(() => {
                if(e.target) {
                   (e.target as HTMLInputElement).setSelectionRange(result.newCursorPos, result.newCursorPos);
                }
            });
            return;
        }
        
        if (e.key !== 'Tab' && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
             if (completionState.active) {
                 setCompletionState(prev => ({ ...prev, active: false }));
             }
        }
    };

    // Long Press to Copy Logic
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const longPressTimer = useRef<any>(null);

    const handleMouseDown = (msgId: string, content: string) => {
        longPressTimer.current = setTimeout(() => {
            navigator.clipboard.writeText(content);
            setCopiedId(msgId);
            setTimeout(() => setCopiedId(null), 2000); // Reset after 2s
        }, 600); // 600ms long press
    };

    const handleMouseUp = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const handleMouseLeave = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#18181b] border-l border-[#000000] w-80 lg:w-96 shrink-0 z-10">
            <div className="h-12 border-b border-[#000000] flex items-center px-4 justify-between shrink-0 bg-[#18181b] shadow-sm">
                <span className="font-semibold text-xs uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                    <User className="w-4 h-4" /> Stream Chat
                    {isMod && <span className="bg-green-900/50 text-green-400 text-[10px] px-1.5 py-0.5 rounded ml-2 border border-green-900">MOD</span>}
                    {isPaused && <span className="text-red-500/80 text-[10px] ml-2 font-bold animate-pulse">PAUSED</span>}
                </span>
                
                <div className="flex items-center gap-1">
                    {shortcutsDisabled && (
                        <div className="group relative">
                            <AlertTriangle className="w-4 h-4 text-yellow-500 mr-2 cursor-help" />
                             <div className="absolute top-full right-0 mt-2 w-48 bg-[#2d2d2d] text-neutral-200 text-xs p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                                click chat to enable shortcuts
                            </div>
                        </div>
                    )}
                    
                    <button
                        onClick={() => setIsManualPaused(!isManualPaused)}
                        className={`p-1.5 rounded transition-colors ${isManualPaused ? 'bg-red-500/20 text-red-400' : 'hover:bg-[#2d2d2d] text-neutral-400 hover:text-white'}`}
                        title={isManualPaused ? "Resume Chat" : "Pause Chat"}
                    >
                        {isManualPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    </button>

                    <button 
                        onClick={() => setShowSettings(true)}
                        className="p-1.5 hover:bg-[#2d2d2d] rounded text-neutral-400 hover:text-white transition-colors"
                        title="Chat Settings"
                    >
                        <Settings className="w-4 h-4" />
                    </button>
                </div>
            </div>
            
            <div 
                className="flex-1 overflow-y-auto p-2 space-y-1 hover:scrollbar-thumb-[#404040]" 
                ref={scrollRef}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <style>{`
                    .no-scrollbar::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-neutral-500 space-y-2 opacity-50">
                        <User className="w-8 h-8" />
                        <span className="text-sm">Welcome to the chat room!</span>
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <div 
                        key={msg.id} 
                        className={`relative break-words px-4 py-1 -mx-2 rounded hover:bg-[#26262c] transition-colors group ${alternatingBackground && idx % 2 === 1 ? 'bg-[#1f1f23]/30' : ''} select-none`}
                        style={{ fontSize: `${fontSize}px`, lineHeight: lineHeight }}
                        onMouseDown={() => handleMouseDown(msg.id, msg.message)}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseLeave}
                    >
                       {/* Mod Actions Overlay */}
                       {isMod && (
                           <div className="absolute right-2 top-0 bottom-0 hidden group-hover:flex items-center gap-1 bg-[#18181b] pl-2 shadow-xl z-20">
                               <button onClick={() => deleteMessage(msg.id)} title="Delete Message" className="p-1 hover:bg-neutral-700 rounded text-neutral-400 hover:text-red-400 transition-colors">
                                   <Trash2 className="w-3.5 h-3.5" />
                               </button>
                               <button onClick={() => timeoutUser(msg.username)} title="Timeout (10s)" className="p-1 hover:bg-neutral-700 rounded text-neutral-400 hover:text-yellow-400 transition-colors">
                                   <Clock className="w-3.5 h-3.5" />
                               </button>
                               <button onClick={() => banUser(msg.username)} title="Ban User" className="p-1 hover:bg-neutral-700 rounded text-neutral-400 hover:text-red-600 transition-colors">
                                   <Ban className="w-3.5 h-3.5" />
                               </button>
                           </div>
                       )}

                       {/* Copied Overlay */}
                       {copiedId === msg.id && (
                           <div className="absolute inset-0 bg-green-500/20 backdrop-blur-[1px] flex items-center justify-center rounded z-30 animate-in fade-in duration-200">
                               <span className="text-green-400 font-bold text-sm bg-black/50 px-2 py-1 rounded shadow-sm">Copied!</span>
                           </div>
                       )}

                       {/* Badges */}
                       {msg.badges && Object.entries(msg.badges).map(([key, version]) => {
                           if (!version) return null;
                           const badgeSet = badges ? badges[key] : undefined;
                           const url = badgeSet ? badgeSet[version] : undefined;
                           if (!url) {
                               // Fallback for special badges if not found or while loading
                               if (key === 'broadcaster') return <span key={key} className="inline-block bg-[#e91916] text-white text-[10px] font-bold px-1 rounded mr-1 align-middle h-[18px] leading-[18px]">Streamer</span>;
                               if (key === 'moderator') return <span key={key} className="inline-block bg-[#00ad03] text-white text-[10px] font-bold px-1 rounded mr-1 align-middle h-[18px] leading-[18px]">Mod</span>;
                               return null;
                           }
                           return (
                               <img 
                                   key={key} 
                                   src={url} 
                                   alt={key} 
                                   className="inline-block mr-1 align-middle" 
                                   style={{ height: '18px', width: '18px' }}
                               />
                           );
                       })}

                       <span style={{ color: msg.color || '#a970ff' }} className="font-bold mr-1 hover:underline cursor-pointer align-middle decoration-2 underline-offset-2">{msg.username}:</span>
                       <span className="text-[#efeff1] align-middle">
                           {parseMessage(msg, customEmotes).map((part, i) => (
                               part.type === 'emote' ? (
                                   <img 
                                       key={i} 
                                       src={part.url} 
                                       alt={part.content} 
                                       title={part.content} 
                                       className="inline-block align-middle mx-1" 
                                       style={{ height: 'min(32px, 1.2em)', marginTop: '-0.2em' }}
                                   />
                               ) : (
                                   <span key={i}>{part.content}</span>
                               )
                           ))}
                       </span>
                    </div>
                ))}
            </div>

            <div className="p-4 shrink-0 bg-[#18181b] flex flex-col gap-2 border-t border-[#2d2d2d]">
                {user ? (
                    <form onSubmit={handleSend} className="relative">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Send a message" 
                            className="w-full bg-[#2d2d2d] text-white rounded-lg pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#9146ff]/50 placeholder-neutral-500 transition-all border border-transparent focus:border-[#9146ff]"
                        />
                        <button 
                            type="submit" 
                            className="absolute right-2 top-2 p-1 text-neutral-400 hover:text-[#bf94ff] transition-colors disabled:opacity-50"
                            disabled={!input.trim()}
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                ) : (
                    <div className="bg-[#2d2d2d] p-3 rounded-lg text-center">
                        <p className="text-sm text-neutral-400">Log in to chat</p>
                    </div>
                )}
            </div>

            {showSettings && (
                <SettingsModal onClose={() => setShowSettings(false)} />
            )}
        </div>
    );
};
