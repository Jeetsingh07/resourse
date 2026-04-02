import { useEffect, useState, useRef } from "react";
import AgoraRTC, { ICameraVideoTrack, IMicrophoneAudioTrack } from "agora-rtc-sdk-ng";

interface VideoRoomProps {
    meetingId: string;
    role: "STUDENT" | "TEACHER";
    onLeave: () => void;
}

// Mock users for UI demonstration
const MOCK_USERS = [
    { id: "1", name: "Prof. Rivera", role: "TEACHER", isSpeaking: true },
    { id: "2", name: "Sarah Chen", role: "STUDENT" },
    { id: "3", name: "Marcus Johnson", role: "STUDENT", isRaisedHand: true },
    { id: "4", name: "Priya Sharma", role: "STUDENT" },
];

export default function VideoRoom({ meetingId, role, onLeave }: VideoRoomProps) {
    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);
    const [handRaised, setHandRaised] = useState(false);

    // Local Media Tracks
    const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
    const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
    const videoRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Initialize Local Tracks
        async function initLocalMedia() {
            try {
                const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
                const videoTrack = await AgoraRTC.createCameraVideoTrack();
                setLocalAudioTrack(audioTrack);
                setLocalVideoTrack(videoTrack);
                if (videoRef.current) {
                    videoTrack.play(videoRef.current);
                }
            } catch (error) {
                console.error("Camera/Mic access denied or error:", error);
            }
        }

        initLocalMedia();

        return () => {
            localAudioTrack?.close();
            localVideoTrack?.close();
        };
    }, []);

    const toggleMic = () => {
        if (localAudioTrack) {
            localAudioTrack.setMuted(micOn);
            setMicOn(!micOn);
        }
    };

    const toggleCamera = () => {
        if (localVideoTrack) {
            localVideoTrack.setMuted(cameraOn);
            setCameraOn(!cameraOn);
        }
    };

    return (
        <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-900 text-slate-100 font-sans">
            {/* Header */}
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => {
                            localAudioTrack?.close();
                            localVideoTrack?.close();
                            onLeave();
                        }}
                        className="flex items-center justify-center rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-inner">
                        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-wide">Live Class: Advanced React Patterns</h1>
                        <p className="text-xs font-medium text-slate-400">Meeting ID: <span className="font-mono text-indigo-400">{meetingId}</span> • 28 Participants</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 border border-red-500/20">
                    <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-red-500">Rec 00:24:15</span>
                </div>
            </header>

            {/* Main Grid View */}
            <main className="flex-1 overflow-y-auto p-4 flex gap-4">

                {/* Remote Users Grid */}
                <div className="grid flex-1 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[1fr]">

                    {/* Main Teacher / Shared Screen (Span 2 for emphasis if needed, but let's just make it grid) */}
                    <div className="group relative col-span-1 md:col-span-2 row-span-2 overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 shadow-xl">
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent z-10"></div>
                        {/* Mock Teacher Video */}
                        <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=1200&auto=format" alt="Teacher" className="h-full w-full object-cover" />
                        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
                            <div className="flex items-center gap-2 rounded-lg bg-black/50 px-3 py-1.5 backdrop-blur-md">
                                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                                <span className="text-sm font-medium text-white shadow-sm">Prof. Rivera (Host)</span>
                            </div>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 backdrop-blur-md">
                                <svg className="h-4 w-4 text-sky-400" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                                </svg>
                            </div>
                        </div>
                        {/* Status indicator right side */}
                        <div className="absolute top-4 right-4 z-20 rounded-lg bg-indigo-600 px-2 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
                            Teacher
                        </div>
                    </div>

                    {/* Local User View (My Camera) */}
                    <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 shadow-lg group">
                        <div className="absolute inset-0 z-10" ref={videoRef}></div>
                        {/* Overlay if camera off */}
                        {!cameraOn && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-800">
                                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-slate-700 text-2xl font-bold text-slate-400">
                                    {role === "TEACHER" ? "T" : "S"}
                                </div>
                                <span className="text-xs font-medium text-slate-400">Camera Off</span>
                            </div>
                        )}
                        <div className="absolute bottom-3 left-3 z-30 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur-md">
                            <span className="text-sm font-medium text-white">You</span>
                        </div>
                    </div>

                    {/* Other Mock Participants */}
                    {MOCK_USERS.filter(u => u.role !== "TEACHER").map((user) => (
                        <div key={user.id} className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 shadow-lg">
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800">
                                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-slate-600 font-bold text-white text-xl shadow-inner">
                                    {user.name.charAt(0)}
                                </div>
                            </div>
                            <div className="absolute bottom-3 left-3 z-30 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 backdrop-blur-md">
                                <span className="text-sm font-medium text-white">{user.name}</span>
                            </div>
                            {!user.isSpeaking && (
                                <div className="absolute top-3 right-3 z-30 flex h-6 w-6 items-center justify-center rounded-md bg-red-500/80 backdrop-blur-md">
                                    <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M10.8 4.9c0-.66.54-1.2 1.2-1.2s1.2.54 1.2 1.2l-.01 3.91L15 10.6V5c0-1.66-1.34-3-3-3c-1.54 0-2.79 1.16-2.96 2.65l1.76 1.76V4.9zM19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-2.87 3.53L4.27 2.67 3 3.94l3.12 3.12C5.45 7.9 5 9.38 5 11h1.7c0-1.6.72-3 1.83-3.95l1.6 1.6C10.05 8.79 10 8.94 10 9.1V11c0 2.76 2.24 5 5 5 .16 0 .31-.05.45-.08l2.61 2.61 1.27-1.27-3.2-3.2z" />
                                    </svg>
                                </div>
                            )}
                            {user.isRaisedHand && (
                                <div className="absolute bottom-3 right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 shadow-lg animate-bounce">
                                    ✋
                                </div>
                            )}
                        </div>
                    ))}

                </div>

            </main>

            {/* Control Bar */}
            <footer className="flex h-20 shrink-0 items-center justify-center gap-6 border-t border-slate-800 bg-slate-900 px-6">

                <button
                    onClick={toggleMic}
                    className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${micOn ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}
                >
                    {micOn ? (
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                    ) : (
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clipRule="evenodd" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                        </svg>
                    )}
                </button>

                <button
                    onClick={toggleCamera}
                    className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${cameraOn ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                </button>

                <button
                    onClick={() => setHandRaised(!handRaised)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${handRaised ? 'bg-amber-500 hover:bg-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-slate-700 hover:bg-slate-600 text-amber-500'}`}
                    title="Raise Hand"
                >
                    <span className="text-xl">✋</span>
                </button>

                <button
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-white transition-all ml-4"
                    title="Whiteboard"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                    </svg>
                </button>

                <button
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-white transition-all relative"
                    title="Chat"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-900">3</span>
                </button>

                <div className="mx-4 h-8 w-px bg-slate-700"></div>

                <button
                    onClick={() => {
                        localAudioTrack?.close();
                        localVideoTrack?.close();
                        onLeave();
                    }}
                    className="flex h-12 items-center justify-center gap-2 rounded-full bg-red-600 px-6 font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-500 transition-all font-sans"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
                    </svg>
                    Leave
                </button>

            </footer>
        </div>
    );
}
