import { useState } from "react";
import ClassroomLogin from "./ClassroomLogin";
import VideoRoom from "./VideoRoom";

export default function ClassroomApp() {
    const [userRole, setUserRole] = useState<"STUDENT" | "TEACHER" | null>(null);
    const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null);
    const [joinInput, setJoinInput] = useState("");

    if (!userRole) {
        return <ClassroomLogin onLogin={setUserRole} />;
    }

    if (activeMeetingId) {
        return (
            <VideoRoom
                meetingId={activeMeetingId}
                role={userRole}
                onLeave={() => setActiveMeetingId(null)}
            />
        );
    }

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
            {/* Sidebar Navigation */}
            <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-white shadow-sm flex flex-col">
                <div className="flex h-16 items-center border-b border-slate-200 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-md">
                            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                            </svg>
                        </div>
                        <span className="text-lg font-bold text-slate-800 tracking-tight">EduSecure</span>
                    </div>
                </div>
                <nav className="flex-1 space-y-1 p-4">
                    <a href="#" className="flex items-center gap-3 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700">
                        <svg className="h-5 w-5 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        Dashboard
                    </a>
                    <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <svg className="h-5 w-5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Live Classes
                    </a>
                    <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        <svg className="h-5 w-5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Attendance & Time
                    </a>
                </nav>
                <div className="border-t border-slate-200 p-4">
                    <button
                        onClick={() => setUserRole(null)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                        <svg className="h-5 w-5 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Log out
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto">
                <div className="h-64 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8 shadow-inner">
                    <div className="mt-8 flex items-center gap-4">
                        <div className="h-20 w-20 rounded-full border-4 border-white/20 bg-white/10 p-1 flex items-center justify-center backdrop-blur-sm">
                            <div className="h-full w-full rounded-full bg-white flex items-center justify-center text-2xl font-bold text-indigo-600">
                                {userRole === "TEACHER" ? "👨‍🏫" : "🧑‍🎓"}
                            </div>
                        </div>
                        <div>
                            <div className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-md mb-2">
                                {userRole}
                            </div>
                            <h1 className="text-3xl font-bold text-white tracking-tight drop-shadow-sm">Welcome back!</h1>
                            <p className="mt-1 text-sm font-medium text-white/80">
                                Ready for your next learning session?
                            </p>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl px-8 py-8 -mt-8">
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-slate-800">Your Dashboard</h2>
                            {userRole === "TEACHER" && (
                                <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors">
                                    + Create New Class
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-6 flex flex-col items-center justify-center text-center">
                                <div className="mb-4 rounded-full bg-indigo-100 p-4 shrink-0">
                                    <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-slate-800">Join Active Class</h3>
                                <p className="mt-1 text-sm text-slate-500 lg:w-3/4">
                                    Enter Meeting ID and Password to connect to live video and whiteboard.
                                </p>
                                <div className="mt-4 flex w-full max-w-sm gap-2">
                                    <input
                                        type="text"
                                        value={joinInput}
                                        onChange={(e) => setJoinInput(e.target.value)}
                                        placeholder="Meeting ID"
                                        className="block w-full rounded-lg border-0 bg-white py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                    />
                                    <button
                                        onClick={() => {
                                            if (joinInput.trim()) {
                                                setActiveMeetingId(joinInput.trim());
                                            }
                                        }}
                                        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 shrink-0"
                                    >
                                        Join
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Upcoming Schedule</h3>

                                {[1, 2].map((i) => (
                                    <div key={i} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex flex-col items-center justify-center rounded-lg bg-indigo-50 px-4 py-2 shrink-0">
                                            <span className="text-xs font-bold uppercase text-indigo-600">Apr</span>
                                            <span className="text-xl font-bold tracking-tight text-indigo-900">02</span>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-slate-800">Advanced React Patterns</h4>
                                            <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                                                Prof. Alex Rivera • 10:00 AM - 11:30 AM
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center">
                                            <button className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">Classroom Features (Pending Implementation)</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { icon: '🎥', title: 'Video Call (Agora)' },
                                    { icon: '💬', title: 'Real-time Chat' },
                                    { icon: '🖍️', title: 'Interactive Whiteboard' },
                                    { icon: '✋', title: 'Hand Raise System' },
                                    { icon: '⏱️', title: 'Auto Time Tracking' },
                                    { icon: '📊', title: 'Attendance Stats' },
                                ].map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 cursor-not-allowed opacity-60 grayscale-[50%] hover:grayscale-0 hover:opacity-100 transition-all">
                                        <span className="text-xl">{feature.icon}</span>
                                        <span className="text-xs font-semibold text-slate-600 break-words">{feature.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
