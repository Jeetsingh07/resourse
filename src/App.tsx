import { useEffect, useMemo, useRef, useState } from "react";

/**
 * College Resource Management System
 * – Simulates a Java Swing desktop app (frontend) with Java backend (mocked in-memory)
 * – Enterprise-style UI: menu bar, toolbars, tabbed panes, tables, dialogs
 */

type ResourceType = "CLASSROOM" | "LAB" | "AUDITORIUM" | "EQUIPMENT" | "LIBRARY" | "VEHICLE";
type ResourceStatus = "AVAILABLE" | "BOOKED" | "MAINTENANCE" | "OUT_OF_SERVICE";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
type UserRole = "ADMIN" | "FACULTY" | "STAFF" | "STUDENT";

interface Department {
  id: string;
  code: string;
  name: string;
  hod: string;
  budget: number;
}

interface Resource {
  id: string;
  code: string;
  name: string;
  type: ResourceType;
  departmentId: string;
  location: string;
  capacity?: number;
  status: ResourceStatus;
  acquiredOn: string; // ISO
  value: number;
  condition: number; // 0-100
  lastMaintenance?: string;
  specs?: Record<string, string>;
  image?: string;
}

interface Booking {
  id: string;
  resourceId: string;
  title: string;
  departmentId: string;
  requestedBy: string;
  role: UserRole;
  start: string; // ISO
  end: string; // ISO
  attendees?: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  purpose: string;
}

interface MaintenanceRequest {
  id: string;
  resourceId: string;
  reportedBy: string;
  departmentId: string;
  issue: string;
  priority: Priority;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  createdOn: string;
  assignedTo?: string;
  costEstimate?: number;
}

interface User {
  id: string;
  name: string;
  role: UserRole;
  departmentId: string;
  email: string;
}

const DEPARTMENTS: Department[] = [
  { id: "CSE", code: "CSE", name: "Computer Science & Engineering", hod: "Dr. A. Rao", budget: 1250000 },
  { id: "ECE", code: "ECE", name: "Electronics & Communication", hod: "Dr. S. Menon", budget: 980000 },
  { id: "MECH", code: "ME", name: "Mechanical Engineering", hod: "Dr. K. Sharma", budget: 1500000 },
  { id: "CIVIL", code: "CE", name: "Civil Engineering", hod: "Dr. P. Iyer", budget: 1100000 },
  { id: "MBA", code: "MBA", name: "Management Studies", hod: "Dr. R. Gupta", budget: 720000 },
  { id: "SCI", code: "SCI", name: "Applied Sciences", hod: "Dr. N. Verma", budget: 650000 },
];

const USERS: User[] = [
  { id: "u1", name: "Admin Office", role: "ADMIN", departmentId: "CSE", email: "admin@college.edu" },
  { id: "u2", name: "Prof. Arjun Mehta", role: "FACULTY", departmentId: "CSE", email: "arjun.mehta@college.edu" },
  { id: "u3", name: "Dr. Sneha Pillai", role: "FACULTY", departmentId: "ECE", email: "sneha@college.edu" },
  { id: "u4", name: "Maintenance Head", role: "STAFF", departmentId: "CSE", email: "maint@college.edu" },
  { id: "u5", name: "Lab Incharge", role: "STAFF", departmentId: "MECH", email: "lab@college.edu" },
];

const INITIAL_RESOURCES: Resource[] = [
  {
    id: "R-101",
    code: "CSE-LAB1",
    name: "Programming Lab 1",
    type: "LAB",
    departmentId: "CSE",
    location: "Block A, 2nd Floor",
    capacity: 60,
    status: "AVAILABLE",
    acquiredOn: "2021-07-15",
    value: 1850000,
    condition: 86,
    lastMaintenance: "2024-09-10",
    specs: { PCs: "60", OS: "Ubuntu 22.04 / Win11", Projector: "Epson EB-X05" },
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format",
  },
  {
    id: "R-102",
    code: "CSE-201",
    name: "Smart Classroom 201",
    type: "CLASSROOM",
    departmentId: "CSE",
    location: "Block A, 2nd Floor",
    capacity: 80,
    status: "BOOKED",
    acquiredOn: "2019-01-10",
    value: 420000,
    condition: 78,
    lastMaintenance: "2024-06-21",
    specs: { InteractivePanel: '75"', AC: "2 Ton x2" },
  },
  {
    id: "R-201",
    code: "ECE-LAB-A",
    name: "VLSI & Embedded Lab",
    type: "LAB",
    departmentId: "ECE",
    location: "Block B, 1st Floor",
    capacity: 40,
    status: "AVAILABLE",
    acquiredOn: "2020-08-01",
    value: 2450000,
    condition: 91,
    specs: { Kits: "ARM, FPGA", Oscilloscopes: "12" },
  },
  {
    id: "R-301",
    code: "ME-WORKSHOP",
    name: "Central Workshop",
    type: "LAB",
    departmentId: "MECH",
    location: "Workshop Complex",
    capacity: 100,
    status: "MAINTENANCE",
    acquiredOn: "2018-03-12",
    value: 3200000,
    condition: 64,
    lastMaintenance: "2024-10-02",
    specs: { Lathes: "8", CNC: "2" },
  },
  {
    id: "R-401",
    code: "AUDI-MAIN",
    name: "Main Auditorium",
    type: "AUDITORIUM",
    departmentId: "MBA",
    location: "Admin Block",
    capacity: 500,
    status: "AVAILABLE",
    acquiredOn: "2017-11-20",
    value: 5800000,
    condition: 82,
    specs: { Sound: "JBL Pro", Seats: "500" },
    image: "https://images.unsplash.com/photo-1507668077129-56e32842af39?q=80&w=1200&auto=format",
  },
  {
    id: "R-501",
    code: "LIB-READ1",
    name: "Digital Library Hall",
    type: "LIBRARY",
    departmentId: "SCI",
    location: "Library Block, GF",
    capacity: 120,
    status: "AVAILABLE",
    acquiredOn: "2022-02-14",
    value: 950000,
    condition: 94,
    specs: { PCs: "40", "E-Journals": "IEEE, ACM" },
  },
  {
    id: "R-601",
    code: "VH-BUS-03",
    name: "College Bus 03",
    type: "VEHICLE",
    departmentId: "CSE",
    location: "Transport Yard",
    capacity: 52,
    status: "AVAILABLE",
    acquiredOn: "2019-06-05",
    value: 2100000,
    condition: 71,
    lastMaintenance: "2024-11-01",
    specs: { Model: "Tata LP", FC: "Valid till 2025-06" },
  },
  {
    id: "R-701",
    code: "EQ-PROJ-12",
    name: "Portable Projector #12",
    type: "EQUIPMENT",
    departmentId: "ECE",
    location: "Store, Block B",
    status: "OUT_OF_SERVICE",
    acquiredOn: "2016-09-09",
    value: 45000,
    condition: 32,
    specs: { Lumens: "3200" },
  },
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "B-9001",
    resourceId: "R-102",
    title: "DBMS Lecture - 3rd Year",
    departmentId: "CSE",
    requestedBy: "Prof. Arjun Mehta",
    role: "FACULTY",
    start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(11, 30, 0, 0)).toISOString(),
    attendees: 72,
    status: "APPROVED",
    purpose: "Regular lecture",
  },
  {
    id: "B-9002",
    resourceId: "R-401",
    title: "Industry Guest Talk",
    departmentId: "MBA",
    requestedBy: "Admin Office",
    role: "ADMIN",
    start: new Date(Date.now() + 86400000 * 2).toISOString(),
    end: new Date(Date.now() + 86400000 * 2 + 7200000).toISOString(),
    attendees: 320,
    status: "PENDING",
    purpose: "Placement drive keynote",
  },
  {
    id: "B-9003",
    resourceId: "R-101",
    title: "Python Workshop",
    departmentId: "CSE",
    requestedBy: "Prof. Arjun Mehta",
    role: "FACULTY",
    start: new Date(Date.now() + 86400000).toISOString(),
    end: new Date(Date.now() + 86400000 + 10800000).toISOString(),
    attendees: 55,
    status: "APPROVED",
    purpose: "Hands-on session",
  },
];

const INITIAL_MAINT: MaintenanceRequest[] = [
  {
    id: "M-501",
    resourceId: "R-301",
    reportedBy: "Lab Incharge",
    departmentId: "MECH",
    issue: "CNC spindle vibration above threshold",
    priority: "HIGH",
    status: "IN_PROGRESS",
    createdOn: new Date(Date.now() - 86400000 * 3).toISOString(),
    assignedTo: "Maintenance Head",
    costEstimate: 45000,
  },
  {
    id: "M-502",
    resourceId: "R-701",
    reportedBy: "Dr. Sneha Pillai",
    departmentId: "ECE",
    issue: "Lamp failure, color wheel noise",
    priority: "MEDIUM",
    status: "OPEN",
    createdOn: new Date(Date.now() - 86400000 * 7).toISOString(),
    costEstimate: 8000,
  },
];

function clsx(...s: (string | false | undefined)[]) {
  return s.filter(Boolean).join(" ");
}

function formatINR(n: number) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
  } catch {
    return `₹${n.toLocaleString("en-IN")}`;
  }
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" });
}

function getStatusColor(s: ResourceStatus) {
  switch (s) {
    case "AVAILABLE":
      return "text-emerald-700 bg-emerald-50 ring-emerald-200";
    case "BOOKED":
      return "text-amber-700 bg-amber-50 ring-amber-200";
    case "MAINTENANCE":
      return "text-sky-700 bg-sky-50 ring-sky-200";
    case "OUT_OF_SERVICE":
      return "text-rose-700 bg-rose-50 ring-rose-200";
  }
}

function getPriorityColor(p: Priority) {
  switch (p) {
    case "LOW":
      return "text-slate-600 bg-slate-50 ring-slate-200";
    case "MEDIUM":
      return "text-amber-700 bg-amber-50 ring-amber-200";
    case "HIGH":
      return "text-orange-700 bg-orange-50 ring-orange-200";
    case "URGENT":
      return "text-rose-700 bg-rose-50 ring-rose-200";
  }
}

export default function App() {
  // Simulate Java backend state (in-memory DAO)
  const [resources, setResources] = useState<Resource[]>(INITIAL_RESOURCES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [maint, setMaint] = useState<MaintenanceRequest[]>(INITIAL_MAINT);
  const [departments] = useState<Department[]>(DEPARTMENTS);
  const [currentUser, setCurrentUser] = useState<User>(USERS[0]);

  // UI state (Swing-like)
  const [activeTab, setActiveTab] = useState<"DASHBOARD" | "RESOURCES" | "BOOKINGS" | "MAINTENANCE" | "REPORTS" | "ADMIN">("DASHBOARD");
  const [resourceFilter, setResourceFilter] = useState<{ q: string; type: ResourceType | "ALL"; dept: string; status: ResourceStatus | "ALL" }>({
    q: "",
    type: "ALL",
    dept: "ALL",
    status: "ALL",
  });
  const [selectedResourceId, setSelectedResourceId] = useState<string>(INITIAL_RESOURCES[0].id);

  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [showResourceDialog, setShowResourceDialog] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [showMaintDialog, setShowMaintDialog] = useState(false);

  const selectedResource = useMemo(() => resources.find((r) => r.id === selectedResourceId) || resources[0], [resources, selectedResourceId]);

  // Derived data
  const stats = useMemo(() => {
    const total = resources.length;
    const available = resources.filter((r) => r.status === "AVAILABLE").length;
    const booked = resources.filter((r) => r.status === "BOOKED").length;
    const maintCount = resources.filter((r) => r.status === "MAINTENANCE" || r.status === "OUT_OF_SERVICE").length;
    const totalValue = resources.reduce((a, r) => a + r.value, 0);
    const openMaint = maint.filter((m) => m.status === "OPEN" || m.status === "IN_PROGRESS").length;
    return { total, available, booked, maintCount, totalValue, openMaint };
  }, [resources, maint]);

  const filteredResources = useMemo(() => {
    return resources.filter((r) => {
      const q = resourceFilter.q.trim().toLowerCase();
      const matchesQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      const matchesType = resourceFilter.type === "ALL" || r.type === resourceFilter.type;
      const matchesDept = resourceFilter.dept === "ALL" || r.departmentId === resourceFilter.dept;
      const matchesStatus = resourceFilter.status === "ALL" || r.status === resourceFilter.status;
      return matchesQ && matchesType && matchesDept && matchesStatus;
    });
  }, [resources, resourceFilter]);

  const bookingsForSelected = useMemo(
    () => bookings.filter((b) => b.resourceId === selectedResourceId).sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [bookings, selectedResourceId]
  );

  // Keyboard shortcuts (Swing-like)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        setShowBookingDialog(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        document.getElementById("resource-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Actions (mock backend service calls)
  const createBooking = (payload: Omit<Booking, "id" | "status">) => {
    const id = `B-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: Booking = { ...payload, id, status: currentUser.role === "ADMIN" ? "APPROVED" : "PENDING" };
    setBookings((prev) => [newBooking, ...prev]);
    // optimistic status update
    setResources((prev) => prev.map((r) => (r.id === payload.resourceId ? { ...r, status: "BOOKED" as ResourceStatus } : r)));
  };

  const updateResource = (updated: Resource) => {
    setResources((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const addResource = (partial: Omit<Resource, "id">) => {
    const id = `R-${Math.floor(100 + Math.random() * 900)}`;
    const res: Resource = { ...partial, id };
    setResources((prev) => [res, ...prev]);
    setSelectedResourceId(id);
  };

  const createMaint = (payload: Omit<MaintenanceRequest, "id" | "createdOn" | "status">) => {
    const id = `M-${Math.floor(100 + Math.random() * 900)}`;
    const req: MaintenanceRequest = { ...payload, id, createdOn: new Date().toISOString(), status: "OPEN" };
    setMaint((prev) => [req, ...prev]);
    // move resource to maintenance if high/urgent
    if (payload.priority === "HIGH" || payload.priority === "URGENT") {
      setResources((prev) => prev.map((r) => (r.id === payload.resourceId ? { ...r, status: "MAINTENANCE" } : r)));
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#dfe3e8] text-[13px] text-slate-800 antialiased select-none">
      {/* Window chrome */}
      <div className="flex h-7 items-center justify-between border-b border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200 px-2 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-sm bg-gradient-to-b from-sky-500 to-indigo-600 shadow-inner ring-1 ring-black/10" />
          <span className="font-semibold tracking-wide text-slate-700">College Resource Management System</span>
          <span className="ml-2 rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">Java Swing + Java Backend (Simulated)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-[11px] text-slate-500">Build 1.4.2 • JDK 17</span>
          <div className="flex items-center gap-1">
            <WindowDot />
            <WindowDot />
            <WindowDot danger />
          </div>
        </div>
      </div>

      {/* Menu bar */}
      <div className="flex items-center gap-4 border-b border-slate-300 bg-[#f3f5f7] px-2 py-1">
        <Menu label="File">
          <MenuItem kbd="Ctrl+N" onClick={() => setShowBookingDialog(true)}>New Booking</MenuItem>
          <MenuDivider />
          <MenuItem onClick={() => window.print()}>Print</MenuItem>
          <MenuItem disabled>Export to Excel</MenuItem>
        </Menu>
        <Menu label="Edit">
          <MenuItem onClick={() => setShowResourceDialog(true)}>New Resource</MenuItem>
          <MenuItem onClick={() => setEditingResource(selectedResource)}>Edit Selected</MenuItem>
        </Menu>
        <Menu label="View">
          <MenuItem onClick={() => setActiveTab("DASHBOARD")}>Dashboard</MenuItem>
          <MenuItem onClick={() => setActiveTab("RESOURCES")}>Resource Inventory</MenuItem>
          <MenuItem onClick={() => setActiveTab("BOOKINGS")}>Bookings</MenuItem>
          <MenuItem onClick={() => setActiveTab("MAINTENANCE")}>Maintenance</MenuItem>
          <MenuItem onClick={() => setActiveTab("REPORTS")}>Reports</MenuItem>
        </Menu>
        <Menu label="Tools">
          <MenuItem onClick={() => setShowMaintDialog(true)}>Log Maintenance</MenuItem>
          <MenuItem disabled>Synchronize with ERP</MenuItem>
        </Menu>
        <Menu label="Help">
          <MenuItem disabled>About CRMS</MenuItem>
        </Menu>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-1 md:flex">
            <span className="text-[11px] text-slate-500">User:</span>
            <select
              className="h-6 rounded border border-slate-300 bg-white px-1 text-[12px] outline-none ring-0"
              value={currentUser.id}
              onChange={(e) => setCurrentUser(USERS.find((u) => u.id === e.target.value) || USERS[0])}
              title="Switch user (simulates login)"
            >
              {USERS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
          <ToolbarButton icon="📅" label="Today" onClick={() => setActiveTab("BOOKINGS")} />
          <ToolbarButton icon="🧾" label="New" onClick={() => setShowBookingDialog(true)} />
          <ToolbarButton icon="🛠️" label="Maintain" onClick={() => setShowMaintDialog(true)} />
        </div>
      </div>

      {/* Main split pane */}
      <div className="grid h-[calc(100vh-3.25rem)] grid-cols-12 gap-0">
        {/* Left: Navigation Tree + Filters */}
        <aside className="col-span-12 border-r border-slate-300 bg-[#eef1f4] md:col-span-3 lg:col-span-2">
          <div className="border-b border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Navigator
          </div>
          <div className="p-2">
            <Tree>
              <TreeNode label="Dashboard" active={activeTab === "DASHBOARD"} onClick={() => setActiveTab("DASHBOARD")} icon="🏠" />
              <TreeNode label="Resources" active={activeTab === "RESOURCES"} onClick={() => setActiveTab("RESOURCES")} icon="📦" />
              <TreeNode label="Bookings" active={activeTab === "BOOKINGS"} onClick={() => setActiveTab("BOOKINGS")} icon="🗓️" />
              <TreeNode label="Maintenance" active={activeTab === "MAINTENANCE"} onClick={() => setActiveTab("MAINTENANCE")} icon="🛠️" />
              <TreeNode label="Reports" active={activeTab === "REPORTS"} onClick={() => setActiveTab("REPORTS")} icon="📊" />
              <TreeNode label="Administration" active={activeTab === "ADMIN"} onClick={() => setActiveTab("ADMIN")} icon="⚙️" />
            </Tree>

            <div className="mt-3 rounded border border-slate-300 bg-white p-2 shadow-sm">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Quick Filters</div>
              <div className="space-y-1.5">
                <input
                  id="resource-search"
                  placeholder="Search resources… (Ctrl+F)"
                  className="h-7 w-full rounded border border-slate-300 bg-[#fbfcfe] px-2 text-[12px] outline-none ring-1 ring-transparent focus:ring-sky-400"
                  value={resourceFilter.q}
                  onChange={(e) => setResourceFilter((f) => ({ ...f, q: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    className="h-7 rounded border border-slate-300 bg-white px-1 text-[12px]"
                    value={resourceFilter.type}
                    onChange={(e) => setResourceFilter((f) => ({ ...f, type: e.target.value as any }))}
                  >
                    <option value="ALL">All Types</option>
                    {(["CLASSROOM", "LAB", "AUDITORIUM", "EQUIPMENT", "LIBRARY", "VEHICLE"] as ResourceType[]).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    className="h-7 rounded border border-slate-300 bg-white px-1 text-[12px]"
                    value={resourceFilter.dept}
                    onChange={(e) => setResourceFilter((f) => ({ ...f, dept: e.target.value }))}
                  >
                    <option value="ALL">All Dept</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  className="h-7 w-full rounded border border-slate-300 bg-white px-1 text-[12px]"
                  value={resourceFilter.status}
                  onChange={(e) => setResourceFilter((f) => ({ ...f, status: e.target.value as any }))}
                >
                  <option value="ALL">Any Status</option>
                  {(["AVAILABLE", "BOOKED", "MAINTENANCE", "OUT_OF_SERVICE"] as ResourceStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 rounded border border-slate-300 bg-white p-2 shadow-sm">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">System</div>
              <div className="space-y-1 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">DB</span>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200">Connected (H2)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Cache</span>
                  <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 ring-1 ring-sky-200">Warm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Session</span>
                  <span className="truncate">{currentUser.name}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Tabbed pane */}
        <main className="col-span-12 flex min-h-0 flex-col bg-[#f7f8fa] md:col-span-9 lg:col-span-7">
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2 py-1">
            {[
              { k: "DASHBOARD", label: "Dashboard" },
              { k: "RESOURCES", label: "Resource Inventory" },
              { k: "BOOKINGS", label: "Bookings" },
              { k: "MAINTENANCE", label: "Maintenance" },
              { k: "REPORTS", label: "Reports" },
              { k: "ADMIN", label: "Admin" },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setActiveTab(t.k as any)}
                className={clsx(
                  "relative -mb-px rounded-t border px-3 py-1.5 text-[12px]",
                  activeTab === t.k
                    ? "border-slate-300 border-b-[#f7f8fa] bg-[#f7f8fa] font-semibold text-slate-800 shadow-[inset_0_1px_0_white]"
                    : "border-transparent bg-transparent text-slate-600 hover:bg-white/60"
                )}
              >
                {t.label}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-2 pr-1">
              <span className="hidden text-[11px] text-slate-500 sm:inline">Look & Feel:</span>
              <span className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px]">Nimbus</span>
            </div>
          </div>

          {/* Tab content */}
          <div className="min-h-0 flex-1 overflow-auto p-2">
            {activeTab === "DASHBOARD" && (
              <div className="space-y-2">
                {/* KPI cards */}
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
                  <Kpi label="Total Resources" value={stats.total} sub="All assets" tone="slate" />
                  <Kpi label="Available" value={stats.available} sub="Ready to book" tone="emerald" />
                  <Kpi label="Booked Now" value={stats.booked} sub="In use" tone="amber" />
                  <Kpi label="In Maintenance" value={stats.maintCount} sub="Including OOS" tone="sky" />
                  <Kpi label="Open Maint." value={stats.openMaint} sub="Tickets" tone="rose" />
                  <Kpi label="Asset Value" value={formatINR(stats.totalValue)} sub="Book value" tone="indigo" />
                </div>

                {/* Split view */}
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-12 xl:col-span-7">
                    <Panel title="Resource Utilization (Today)">
                      <Utilization resources={resources} bookings={bookings} />
                    </Panel>
                    <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                      <Panel title="Top Departments by Bookings">
                        <DeptBookings bookings={bookings} departments={departments} />
                      </Panel>
                      <Panel title="Maintenance Backlog">
                        <MaintBacklog maint={maint} resources={resources} />
                      </Panel>
                    </div>
                  </div>
                  <div className="col-span-12 xl:col-span-5">
                    <Panel title="Upcoming Bookings">
                      <Upcoming bookings={bookings} resources={resources} />
                    </Panel>
                    <Panel title="Recent Activity" className="mt-2">
                      <ActivityFeed bookings={bookings} maint={maint} />
                    </Panel>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "RESOURCES" && (
              <div className="grid h-full grid-rows-[auto_1fr] gap-2">
                <Panel title="Inventory — filter on left, select a row to view details">
                  <div className="flex items-center justify-between pb-2">
                    <div className="text-[11px] text-slate-500">{filteredResources.length} items</div>
                    <div className="flex items-center gap-1.5">
                      <SmallButton onClick={() => setShowResourceDialog(true)}>＋ New Resource</SmallButton>
                      <SmallButton variant="secondary" onClick={() => setEditingResource(selectedResource)}>Edit</SmallButton>
                      <SmallButton variant="ghost" onClick={() => setShowMaintDialog(true)}>Log Issue</SmallButton>
                    </div>
                  </div>
                  <div className="overflow-auto rounded border border-slate-300">
                    <table className="min-w-full border-collapse text-[12px]">
                      <thead className="sticky top-0 z-10 bg-gradient-to-b from-slate-50 to-slate-100">
                        <tr className="text-left">
                          {["Code", "Name", "Type", "Dept", "Location", "Cap.", "Status", "Condition", "Value"].map((h) => (
                            <th key={h} className="border-b border-slate-200 px-2 py-1.5 font-semibold text-slate-600">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredResources.map((r) => (
                          <tr
                            key={r.id}
                            onClick={() => setSelectedResourceId(r.id)}
                            className={clsx(
                              "cursor-pointer border-b border-slate-100 hover:bg-sky-50/60",
                              selectedResourceId === r.id && "bg-sky-100/70"
                            )}
                          >
                            <td className="px-2 py-1.5 font-mono text-[11px]">{r.code}</td>
                            <td className="px-2 py-1.5">{r.name}</td>
                            <td className="px-2 py-1.5">{r.type}</td>
                            <td className="px-2 py-1.5">{r.departmentId}</td>
                            <td className="px-2 py-1.5">{r.location}</td>
                            <td className="px-2 py-1.5">{r.capacity ?? "-"}</td>
                            <td className="px-2 py-1.5">
                              <span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1", getStatusColor(r.status))}>{r.status}</span>
                            </td>
                            <td className="px-2 py-1.5">
                              <ConditionBar value={r.condition} />
                            </td>
                            <td className="px-2 py-1.5">{formatINR(r.value)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
                <Panel title={`Details — ${selectedResource.code}`}>
                  <ResourceDetails
                    resource={selectedResource}
                    bookings={bookingsForSelected}
                    onBook={() => setShowBookingDialog(true)}
                    onEdit={() => {
                      setEditingResource(selectedResource);
                      setShowResourceDialog(true);
                    }}
                    onMaintain={() => setShowMaintDialog(true)}
                  />
                </Panel>
              </div>
            )}

            {activeTab === "BOOKINGS" && (
              <div className="space-y-2">
                <Panel title="Booking Calendar (next 7 days)">
                  <BookingCalendar resources={resources} bookings={bookings} />
                </Panel>
                <Panel title="All Bookings">
                  <BookingsTable
                    bookings={bookings}
                    resources={resources}
                    onApprove={(id) => setBookings((b) => b.map((x) => (x.id === id ? { ...x, status: "APPROVED" } : x)))}
                    onReject={(id) => setBookings((b) => b.map((x) => (x.id === id ? { ...x, status: "REJECTED" } : x)))}
                    onCancel={(id) => setBookings((b) => b.map((x) => (x.id === id ? { ...x, status: "CANCELLED" } : x)))}
                  />
                </Panel>
              </div>
            )}

            {activeTab === "MAINTENANCE" && (
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-12 xl:col-span-8">
                  <Panel title="Maintenance Requests">
                    <MaintTable
                      maint={maint}
                      resources={resources}
                      onResolve={(id) =>
                        setMaint((m) =>
                          m.map((x) => (x.id === id ? { ...x, status: "RESOLVED" } : x))
                        )
                      }
                      onClose={(id) =>
                        setMaint((m) => m.map((x) => (x.id === id ? { ...x, status: "CLOSED" } : x)))
                      }
                    />
                  </Panel>
                </div>
                <div className="col-span-12 xl:col-span-4">
                  <Panel title="Create Request">
                    <QuickMaintForm resources={resources} departments={departments} onCreate={createMaint} currentUser={currentUser} />
                  </Panel>
                  <Panel title="SLA Overview" className="mt-2">
                    <SLA maint={maint} />
                  </Panel>
                </div>
              </div>
            )}

            {activeTab === "REPORTS" && (
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-12 lg:col-span-6">
                  <Panel title="Asset Value by Department">
                    <BarChart
                      data={departments.map((d) => ({
                        label: d.code,
                        value: resources.filter((r) => r.departmentId === d.id).reduce((a, r) => a + r.value, 0),
                      }))}
                    />
                  </Panel>
                </div>
                <div className="col-span-12 lg:col-span-6">
                  <Panel title="Resource Condition Distribution">
                    <Histogram resources={resources} />
                  </Panel>
                </div>
                <div className="col-span-12">
                  <Panel title="Utilization Heatmap (this week)">
                    <Heatmap bookings={bookings} resources={resources} />
                  </Panel>
                </div>
              </div>
            )}

            {activeTab === "ADMIN" && (
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-12 lg:col-span-5">
                  <Panel title="Departments">
                    <table className="w-full text-[12px]">
                      <thead>
                        <tr className="text-left text-slate-600">
                          <th className="py-1 pr-2">Code</th>
                          <th className="py-1 pr-2">Name</th>
                          <th className="py-1 pr-2">HOD</th>
                          <th className="py-1 pr-2 text-right">Budget</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departments.map((d) => (
                          <tr key={d.id} className="border-t border-slate-100">
                            <td className="py-1 pr-2 font-mono">{d.code}</td>
                            <td className="py-1 pr-2">{d.name}</td>
                            <td className="py-1 pr-2">{d.hod}</td>
                            <td className="py-1 pr-2 text-right">{formatINR(d.budget)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Panel>
                </div>
                <div className="col-span-12 lg:col-span-7">
                  <Panel title="System Preferences (simulated)">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <Pref label="Default Booking Duration" value="90 mins" />
                      <Pref label="Approval Workflow" value="Faculty → HOD → Admin" />
                      <Pref label="Maintenance SLA" value="HIGH: 24h, MED: 72h" />
                      <Pref label="Data Retention" value="Bookings: 2 yrs" />
                      <Pref label="Integration" value="ERP (mock), LDAP (mock)" />
                      <Pref label="Backup" value="Nightly @ 02:00" />
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      <SmallButton>Save</SmallButton>
                      <SmallButton variant="secondary">Reset</SmallButton>
                      <SmallButton variant="ghost">Export Config</SmallButton>
                    </div>
                  </Panel>
                </div>
              </div>
            )}
          </div>

          {/* Status bar */}
          <div className="flex items-center justify-between border-t border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200 px-2 py-1 text-[11px] text-slate-600">
            <div className="flex items-center gap-3">
              <span>Ready</span>
              <span className="hidden sm:inline">Records: {resources.length} resources • {bookings.length} bookings • {maint.length} tickets</span>
            </div>
            <div className="flex items-center gap-3">
              <span>Heap: 248 MB / 512 MB</span>
              <span className="hidden sm:inline">Theme: Nimbus</span>
              <span>{new Date().toLocaleString()}</span>
            </div>
          </div>
        </main>

        {/* Right: Properties / Inspector */}
        <aside className="col-span-12 hidden border-l border-slate-300 bg-[#eef1f4] lg:col-span-3 lg:block">
          <div className="border-b border-slate-300 bg-gradient-to-b from-white to-slate-100 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Inspector
          </div>
          <div className="space-y-2 p-2">
            <div className="rounded border border-slate-300 bg-white p-2 shadow-sm">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Selected Resource</div>
              <div className="space-y-1.5">
                <div className="aspect-video w-full overflow-hidden rounded border border-slate-200 bg-slate-50">
                  {selectedResource.image ? (
                    <img src={selectedResource.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[11px] text-slate-400">No image</div>
                  )}
                </div>
                <Labeled label="Code" value={selectedResource.code} mono />
                <Labeled label="Name" value={selectedResource.name} />
                <Labeled label="Type" value={selectedResource.type} />
                <Labeled label="Dept" value={selectedResource.departmentId} />
                <Labeled label="Location" value={selectedResource.location} />
                <Labeled label="Capacity" value={selectedResource.capacity ? String(selectedResource.capacity) : "—"} />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Status</span>
                  <span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1", getStatusColor(selectedResource.status))}>
                    {selectedResource.status}
                  </span>
                </div>
                <div className="pt-1">
                  <div className="mb-1 text-[11px] text-slate-500">Condition</div>
                  <ConditionBar value={selectedResource.condition} />
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <SmallButton onClick={() => setShowBookingDialog(true)}>Book</SmallButton>
                  <SmallButton variant="secondary" onClick={() => setShowMaintDialog(true)}>Maintain</SmallButton>
                </div>
              </div>
            </div>

            <div className="rounded border border-slate-300 bg-white p-2 shadow-sm">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Quick Stats</div>
              <div className="space-y-1 text-[12px]">
                <div className="flex justify-between"><span className="text-slate-500">Value</span><span>{formatINR(selectedResource.value)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Acquired</span><span>{formatDate(selectedResource.acquiredOn)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Last Maint.</span><span>{selectedResource.lastMaintenance ? formatDate(selectedResource.lastMaintenance) : "—"}</span></div>
              </div>
            </div>

            <div className="rounded border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-900 shadow-sm">
              Tip: Use Ctrl+N to create a booking quickly. Tables support single-click select, double-click to edit (simulated).
            </div>
          </div>
        </aside>
      </div>

      {/* Dialogs */}
      {showBookingDialog && (
        <Dialog title="New Booking" onClose={() => setShowBookingDialog(false)}>
          <BookingForm
            resources={resources}
            departments={departments}
            currentUser={currentUser}
            defaultResourceId={selectedResourceId}
            onSubmit={(payload) => {
              createBooking(payload);
              setShowBookingDialog(false);
            }}
            onCancel={() => setShowBookingDialog(false)}
          />
        </Dialog>
      )}

      {showResourceDialog && (
        <Dialog title={editingResource ? `Edit Resource — ${editingResource.code}` : "New Resource"} onClose={() => { setShowResourceDialog(false); setEditingResource(null); }}>
          <ResourceForm
            initial={editingResource ?? undefined}
            departments={departments}
            onSubmit={(res) => {
              if (editingResource) {
                updateResource(res as Resource);
              } else {
                addResource(res as Omit<Resource, "id">);
              }
              setShowResourceDialog(false);
              setEditingResource(null);
            }}
            onCancel={() => { setShowResourceDialog(false); setEditingResource(null); }}
          />
        </Dialog>
      )}

      {showMaintDialog && (
        <Dialog title="Log Maintenance Request" onClose={() => setShowMaintDialog(false)}>
          <QuickMaintForm
            resources={resources}
            departments={departments}
            onCreate={(payload) => {
              createMaint(payload);
              setShowMaintDialog(false);
            }}
            currentUser={currentUser}
            defaultResourceId={selectedResourceId}
          />
        </Dialog>
      )}
    </div>
  );
}

/* ---------- UI Building Blocks (Swing-esque) ---------- */

function WindowDot({ danger }: { danger?: boolean }) {
  return <div className={clsx("h-2.5 w-2.5 rounded-full ring-1 ring-black/10", danger ? "bg-rose-500" : "bg-slate-300")} />;
}

function Menu({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button
        className={clsx("rounded px-2 py-1 text-[12px] hover:bg-white", open && "bg-white")}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
      </button>
      {open && (
        <div className="absolute left-0 top-[26px] z-50 w-56 rounded border border-slate-300 bg-white p-1 shadow-xl">
          {children}
        </div>
      )}
    </div>
  );
}
function MenuItem({ children, onClick, kbd, disabled }: { children: React.ReactNode; onClick?: () => void; kbd?: string; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        "flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[12px] hover:bg-slate-100",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span>{children}</span>
      {kbd && <span className="text-[10px] text-slate-500">{kbd}</span>}
    </button>
  );
}
function MenuDivider() {
  return <div className="my-1 h-px bg-slate-200" />;
}

function ToolbarButton({ icon, label, onClick }: { icon: string; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[12px] shadow-sm hover:bg-slate-50 active:translate-y-[1px]">
      <span>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function Tree({ children }: { children: React.ReactNode }) {
  return <div className="rounded border border-slate-300 bg-white p-1 shadow-sm">{children}</div>;
}
function TreeNode({ label, icon, active, onClick }: { label: string; icon?: string; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={clsx("flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12px] hover:bg-slate-100", active && "bg-sky-100 font-medium text-sky-900")}>
      <span className="w-4 text-center">{icon ?? "•"}</span>
      <span>{label}</span>
    </button>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("rounded border border-slate-300 bg-white shadow-sm", className)}>
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-2 py-1">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">{title}</div>
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-emerald-500/80" />
          <div className="h-2 w-2 rounded-full bg-amber-500/80" />
          <div className="h-2 w-2 rounded-full bg-rose-500/80" />
        </div>
      </div>
      <div className="p-2">{children}</div>
    </div>
  );
}

function Kpi({ label, value, sub, tone = "slate" }: { label: string; value: string | number; sub?: string; tone?: "slate" | "emerald" | "amber" | "sky" | "rose" | "indigo" }) {
  const tones: Record<string, string> = {
    slate: "from-slate-50 to-white ring-slate-200",
    emerald: "from-emerald-50 to-white ring-emerald-200",
    amber: "from-amber-50 to-white ring-amber-200",
    sky: "from-sky-50 to-white ring-sky-200",
    rose: "from-rose-50 to-white ring-rose-200",
    indigo: "from-indigo-50 to-white ring-indigo-200",
  };
  return (
    <div className={clsx("rounded border bg-gradient-to-b p-2 shadow-sm ring-1", tones[tone])}>
      <div className="text-[11px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">{value}</div>
      {sub && <div className="text-[11px] text-slate-500">{sub}</div>}
    </div>
  );
}

function ConditionBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const color = v > 80 ? "bg-emerald-500" : v > 60 ? "bg-sky-500" : v > 40 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded bg-slate-200">
        <div className={clsx("h-full", color)} style={{ width: `${v}%` }} />
      </div>
      <div className="w-8 text-right text-[11px] tabular-nums text-slate-600">{v}%</div>
    </div>
  );
}

function Labeled({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className={clsx("text-[12px]", mono && "font-mono")}>{value}</span>
    </div>
  );
}

function SmallButton({ children, onClick, variant = "primary" }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" }) {
  const styles = {
    primary: "border-sky-600 bg-sky-600 text-white hover:bg-sky-700",
    secondary: "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    ghost: "border-transparent bg-transparent text-slate-600 hover:bg-slate-100",
  }[variant];
  return (
    <button onClick={onClick} className={clsx("h-6 rounded border px-2 text-[12px] shadow-sm active:translate-y-[1px]", styles)}>
      {children}
    </button>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded border border-slate-300 bg-[#f3f5f7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-300 bg-gradient-to-b from-white to-slate-100 px-3 py-2">
          <div className="text-[13px] font-semibold text-slate-800">{title}</div>
          <button onClick={onClose} className="rounded px-2 py-0.5 text-[12px] hover:bg-slate-200">✕</button>
        </div>
        <div className="max-h-[80vh] overflow-auto p-3">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Feature Components ---------- */

function Utilization({ resources, bookings }: { resources: Resource[]; bookings: Booking[] }) {
  // simple per-type utilization today
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0).getTime();
  const end = start + 86400000;
  const todays = bookings.filter((b) => {
    const s = +new Date(b.start);
    const e = +new Date(b.end);
    return e > start && s < end && b.status === "APPROVED";
  });
  const byType = (["CLASSROOM", "LAB", "AUDITORIUM", "EQUIPMENT", "LIBRARY", "VEHICLE"] as ResourceType[]).map((t) => {
    const total = resources.filter((r) => r.type === t).length || 1;
    const used = new Set(todays.filter((b) => resources.find((r) => r.id === b.resourceId && r.type === t)).map((b) => b.resourceId)).size;
    return { label: t, value: Math.round((used / total) * 100) };
  });

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {byType.map((d) => (
        <div key={d.label} className="rounded border border-slate-200 bg-white p-2">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>{d.label}</span>
            <span>{d.value}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded bg-slate-100">
            <div className="h-full bg-sky-500" style={{ width: `${d.value}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function DeptBookings({ bookings, departments }: { bookings: Booking[]; departments: Department[] }) {
  const counts = departments.map((d) => ({
    label: d.code,
    value: bookings.filter((b) => b.departmentId === d.id).length,
  })).sort((a, b) => b.value - a.value).slice(0, 5);
  return (
    <div className="space-y-1.5">
      {counts.map((c) => (
        <div key={c.label} className="flex items-center gap-2">
          <div className="w-10 text-[11px] text-slate-500">{c.label}</div>
          <div className="h-2 flex-1 overflow-hidden rounded bg-slate-100">
            <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, c.value * 20)}%` }} />
          </div>
          <div className="w-6 text-right text-[11px]">{c.value}</div>
        </div>
      ))}
    </div>
  );
}

function MaintBacklog({ maint, resources }: { maint: MaintenanceRequest[]; resources: Resource[] }) {
  const open = maint.filter((m) => m.status !== "CLOSED" && m.status !== "RESOLVED");
  return (
    <div className="space-y-1.5">
      {open.slice(0, 5).map((m) => {
        const r = resources.find((x) => x.id === m.resourceId);
        return (
          <div key={m.id} className="flex items-center justify-between rounded border border-slate-200 bg-white px-2 py-1.5">
            <div>
              <div className="text-[12px] font-medium">{r?.code} — {r?.name}</div>
              <div className="text-[11px] text-slate-500">{m.issue}</div>
            </div>
            <span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1", getPriorityColor(m.priority))}>{m.priority}</span>
          </div>
        );
      })}
      {open.length === 0 && <div className="text-[12px] text-slate-500">No open tickets 🎉</div>}
    </div>
  );
}

function Upcoming({ bookings, resources }: { bookings: Booking[]; resources: Resource[] }) {
  const upcoming = [...bookings]
    .filter((b) => b.status !== "CANCELLED" && b.status !== "REJECTED")
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(0, 6);
  return (
    <div className="space-y-1.5">
      {upcoming.map((b) => {
        const r = resources.find((x) => x.id === b.resourceId);
        return (
          <div key={b.id} className="flex items-center justify-between rounded border border-slate-200 bg-white px-2 py-1.5">
            <div>
              <div className="text-[12px] font-medium">{b.title}</div>
              <div className="text-[11px] text-slate-500">{r?.code} • {formatDateTime(b.start)} → {new Date(b.end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
            </div>
            <span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1",
              b.status === "APPROVED" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" :
              b.status === "PENDING" ? "bg-amber-50 text-amber-700 ring-amber-200" :
              "bg-slate-50 text-slate-700 ring-slate-200"
            )}>{b.status}</span>
          </div>
        );
      })}
    </div>
  );
}

function ActivityFeed({ bookings, maint }: { bookings: Booking[]; maint: MaintenanceRequest[] }) {
  const items = [
    ...bookings.slice(0, 3).map((b) => ({ t: +new Date(b.start), text: `Booking ${b.status.toLowerCase()}: ${b.title}` })),
    ...maint.slice(0, 3).map((m) => ({ t: +new Date(m.createdOn), text: `Maintenance ${m.status.toLowerCase()}: ${m.issue}` })),
  ].sort((a, b) => b.t - a.t);
  return (
    <div className="space-y-1">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-2 text-[12px]">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          <span className="text-slate-700">{it.text}</span>
          <span className="ml-auto text-[10px] text-slate-500">{new Date(it.t).toLocaleTimeString()}</span>
        </div>
      ))}
    </div>
  );
}

function ResourceDetails({ resource, bookings, onBook, onEdit, onMaintain }: { resource: Resource; bookings: Booking[]; onBook: () => void; onEdit: () => void; onMaintain: () => void }) {
  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-12 md:col-span-5">
        <div className="aspect-video w-full overflow-hidden rounded border border-slate-200 bg-slate-50">
          {resource.image ? <img src={resource.image} className="h-full w-full object-cover" alt="" /> : <div className="flex h-full items-center justify-center text-slate-400">No preview</div>}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <SmallButton onClick={onBook}>Book Resource</SmallButton>
          <SmallButton variant="secondary" onClick={onEdit}>Edit Details</SmallButton>
          <SmallButton variant="ghost" onClick={onMaintain}>Report Issue</SmallButton>
          <SmallButton variant="ghost">Print Tag</SmallButton>
        </div>
      </div>
      <div className="col-span-12 md:col-span-7">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
          <Labeled label="Resource ID" value={resource.id} mono />
          <Labeled label="Code" value={resource.code} mono />
          <Labeled label="Name" value={resource.name} />
          <Labeled label="Type" value={resource.type} />
          <Labeled label="Department" value={resource.departmentId} />
          <Labeled label="Location" value={resource.location} />
          <Labeled label="Capacity" value={resource.capacity ? String(resource.capacity) : "—"} />
          <Labeled label="Acquired" value={formatDate(resource.acquiredOn)} />
          <Labeled label="Value" value={formatINR(resource.value)} />
          <Labeled label="Last Maintenance" value={resource.lastMaintenance ? formatDate(resource.lastMaintenance) : "—"} />
        </div>
        {resource.specs && (
          <div className="mt-2">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Specifications</div>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(resource.specs).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded border border-slate-200 bg-white px-2 py-1">
                  <span className="text-[11px] text-slate-500">{k}</span>
                  <span className="text-[12px]">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Upcoming Bookings</div>
          <div className="max-h-32 overflow-auto rounded border border-slate-200">
            <table className="w-full text-[12px]">
              <thead className="bg-slate-50">
                <tr className="text-left text-slate-600">
                  <th className="px-2 py-1">Title</th>
                  <th className="px-2 py-1">When</th>
                  <th className="px-2 py-1">By</th>
                  <th className="px-2 py-1">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 && (
                  <tr><td colSpan={4} className="px-2 py-2 text-slate-500">No bookings</td></tr>
                )}
                {bookings.map((b) => (
                  <tr key={b.id} className="border-t border-slate-100">
                    <td className="px-2 py-1">{b.title}</td>
                    <td className="px-2 py-1">{formatDateTime(b.start)}</td>
                    <td className="px-2 py-1">{b.requestedBy}</td>
                    <td className="px-2 py-1">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingCalendar({ resources, bookings }: { resources: Resource[]; bookings: Booking[] }) {
  // Simple 7-day grid per resource (first 6 resources)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const topResources = resources.slice(0, 6);
  return (
    <div className="overflow-auto">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[160px_repeat(7,1fr)] text-[11px]">
          <div className="sticky left-0 z-10 bg-white px-2 py-1 font-semibold text-slate-600">Resource \ Day</div>
          {days.map((d) => (
            <div key={d.toISOString()} className="px-2 py-1 text-center font-medium text-slate-600">
              {d.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}
            </div>
          ))}
        </div>
        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {topResources.map((r) => (
            <div key={r.id} className="grid grid-cols-[160px_repeat(7,1fr)]">
              <div className="sticky left-0 z-10 truncate bg-white px-2 py-2 font-mono text-[11px]">{r.code}</div>
              {days.map((d) => {
                const dayStart = d.getTime();
                const dayEnd = dayStart + 86400000;
                const dayBookings = bookings.filter((b) => b.resourceId === r.id && +new Date(b.start) < dayEnd && +new Date(b.end) > dayStart && b.status === "APPROVED");
                return (
                  <div key={d.toISOString()} className="relative h-10 border-l border-slate-100 px-1 py-1">
                    {dayBookings.map((b) => {
                      const s = Math.max(+new Date(b.start), dayStart);
                      const e = Math.min(+new Date(b.end), dayEnd);
                      const left = ((s - dayStart) / 86400000) * 100;
                      const width = ((e - s) / 86400000) * 100;
                      return (
                        <div
                          key={b.id}
                          className="absolute top-1 h-8 rounded bg-sky-500/80 px-1 text-[10px] leading-8 text-white shadow"
                          style={{ left: `${left}%`, width: `${Math.max(8, width)}%` }}
                          title={`${b.title} • ${new Date(b.start).toLocaleTimeString()}–${new Date(b.end).toLocaleTimeString()}`}
                        >
                          {b.title}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BookingsTable({ bookings, resources, onApprove, onReject, onCancel }: { bookings: Booking[]; resources: Resource[]; onApprove: (id: string) => void; onReject: (id: string) => void; onCancel: (id: string) => void; }) {
  return (
    <div className="overflow-auto rounded border border-slate-300">
      <table className="min-w-full text-[12px]">
        <thead className="bg-slate-50">
          <tr className="text-left text-slate-600">
            {["ID", "Resource", "Title", "Dept", "Start", "End", "By", "Status", "Actions"].map((h) => (
              <th key={h} className="px-2 py-1.5 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => {
            const r = resources.find((x) => x.id === b.resourceId);
            return (
              <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-2 py-1.5 font-mono text-[11px]">{b.id}</td>
                <td className="px-2 py-1.5">{r?.code}</td>
                <td className="px-2 py-1.5">{b.title}</td>
                <td className="px-2 py-1.5">{b.departmentId}</td>
                <td className="px-2 py-1.5">{formatDateTime(b.start)}</td>
                <td className="px-2 py-1.5">{formatDateTime(b.end)}</td>
                <td className="px-2 py-1.5">{b.requestedBy}</td>
                <td className="px-2 py-1.5">{b.status}</td>
                <td className="px-2 py-1.5">
                  <div className="flex gap-1">
                    <SmallButton onClick={() => onApprove(b.id)}>Approve</SmallButton>
                    <SmallButton variant="secondary" onClick={() => onReject(b.id)}>Reject</SmallButton>
                    <SmallButton variant="ghost" onClick={() => onCancel(b.id)}>Cancel</SmallButton>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MaintTable({ maint, resources, onResolve, onClose }: { maint: MaintenanceRequest[]; resources: Resource[]; onResolve: (id: string) => void; onClose: (id: string) => void; }) {
  return (
    <div className="overflow-auto rounded border border-slate-300">
      <table className="min-w-full text-[12px]">
        <thead className="bg-slate-50">
          <tr className="text-left text-slate-600">
            {["ID", "Resource", "Issue", "Priority", "Status", "Reported", "Assigned", "Est. Cost", "Actions"].map((h) => (
              <th key={h} className="px-2 py-1.5 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {maint.map((m) => {
            const r = resources.find((x) => x.id === m.resourceId);
            return (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="px-2 py-1.5 font-mono text-[11px]">{m.id}</td>
                <td className="px-2 py-1.5">{r?.code}</td>
                <td className="px-2 py-1.5">{m.issue}</td>
                <td className="px-2 py-1.5"><span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1", getPriorityColor(m.priority))}>{m.priority}</span></td>
                <td className="px-2 py-1.5">{m.status}</td>
                <td className="px-2 py-1.5">{formatDate(m.createdOn)}</td>
                <td className="px-2 py-1.5">{m.assignedTo ?? "—"}</td>
                <td className="px-2 py-1.5">{m.costEstimate ? formatINR(m.costEstimate) : "—"}</td>
                <td className="px-2 py-1.5">
                  <div className="flex gap-1">
                    <SmallButton onClick={() => onResolve(m.id)}>Resolve</SmallButton>
                    <SmallButton variant="secondary" onClick={() => onClose(m.id)}>Close</SmallButton>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SLA({ maint }: { maint: MaintenanceRequest[] }) {
  const byPri = (["URGENT", "HIGH", "MEDIUM", "LOW"] as Priority[]).map((p) => ({
    p,
    open: maint.filter((m) => m.priority === p && (m.status === "OPEN" || m.status === "IN_PROGRESS")).length,
  }));
  return (
    <div className="space-y-1.5">
      {byPri.map((x) => (
        <div key={x.p} className="flex items-center justify-between rounded border border-slate-200 bg-white px-2 py-1.5">
          <div className="flex items-center gap-2">
            <span className={clsx("rounded px-1.5 py-0.5 text-[10px] ring-1", getPriorityColor(x.p))}>{x.p}</span>
            <span className="text-[12px]">Open tickets</span>
          </div>
          <span className="text-[12px] font-medium">{x.open}</span>
        </div>
      ))}
      <div className="text-[11px] text-slate-500">SLA targets are simulated. Integrate with Java service for real metrics.</div>
    </div>
  );
}

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-2">
          <div className="w-10 text-[11px] text-slate-500">{d.label}</div>
          <div className="relative h-6 flex-1 overflow-hidden rounded bg-slate-100">
            <div className="absolute inset-y-0 left-0 bg-indigo-500" style={{ width: `${(d.value / max) * 100}%` }} />
            <div className="relative z-10 px-2 text-[11px] leading-6 text-white mix-blend-difference">{formatINR(d.value)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Histogram({ resources }: { resources: Resource[] }) {
  const buckets = [0, 20, 40, 60, 80, 100];
  const counts = buckets.slice(0, -1).map((b, i) => {
    const next = buckets[i + 1];
    const c = resources.filter((r) => r.condition >= b && r.condition < next).length;
    return { label: `${b}-${next - 1}`, value: c };
  });
  // include 100
  counts.push({ label: "100", value: resources.filter((r) => r.condition === 100).length });
  const max = Math.max(1, ...counts.map((c) => c.value));
  return (
    <div className="flex items-end gap-2">
      {counts.map((c) => (
        <div key={c.label} className="flex w-10 flex-col items-center">
          <div className="w-full rounded-t bg-sky-500" style={{ height: `${(c.value / max) * 80 + 4}px` }} title={`${c.label}: ${c.value}`} />
          <div className="mt-1 text-[10px] text-slate-500">{c.label}</div>
        </div>
      ))}
    </div>
  );
}

function Heatmap({ bookings }: { bookings: Booking[]; resources: Resource[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });
  const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8am-7pm
  const cell = (day: Date, hour: number) => {
    const start = new Date(day); start.setHours(hour, 0, 0, 0);
    const end = new Date(day); end.setHours(hour + 1, 0, 0, 0);
    const count = bookings.filter((b) => +new Date(b.start) < +end && +new Date(b.end) > +start && b.status === "APPROVED").length;
    return count;
  };
  const max = Math.max(1, ...days.flatMap((d) => hours.map((h) => cell(d, h))));
  return (
    <div className="overflow-auto">
      <div className="min-w-[640px]">
        <div className="grid" style={{ gridTemplateColumns: `80px repeat(${days.length}, 1fr)` }}>
          <div />
          {days.map((d) => (
            <div key={d.toISOString()} className="px-1 py-1 text-center text-[11px] text-slate-600">
              {d.toLocaleDateString("en-IN", { weekday: "short" })}
            </div>
          ))}
          {hours.map((h) => (
            <>
              <div key={`h-${h}`} className="px-1 py-1 text-right text-[11px] text-slate-500">{h}:00</div>
              {days.map((d) => {
                const v = cell(d, h);
                const intensity = Math.round((v / max) * 100);
                const bg = `hsl(210, 90%, ${90 - intensity * 0.5}%)`;
                return <div key={`${d.toISOString()}-${h}`} className="m-px h-6 rounded" style={{ background: bg }} title={`${v} bookings`} />;
              })}
            </>
          ))}
        </div>
        <div className="mt-2 text-[11px] text-slate-500">Darker = busier. Based on approved bookings.</div>
      </div>
    </div>
  );
}

function Pref({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded border border-slate-200 bg-white px-2 py-1.5">
      <span className="text-[12px] text-slate-600">{label}</span>
      <span className="text-[12px] font-medium">{value}</span>
    </div>
  );
}

/* ---------- Forms ---------- */

function BookingForm({ resources, departments, currentUser, defaultResourceId, onSubmit, onCancel }: {
  resources: Resource[];
  departments: Department[];
  currentUser: User;
  defaultResourceId?: string;
  onSubmit: (payload: Omit<Booking, "id" | "status">) => void;
  onCancel: () => void;
}) {
  const [resourceId, setResourceId] = useState(defaultResourceId ?? resources[0].id);
  const [title, setTitle] = useState("Lecture / Event");
  const [dept, setDept] = useState(currentUser.departmentId);
  const [start, setStart] = useState(() => {
    const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1);
    return d.toISOString().slice(0, 16);
  });
  const [end, setEnd] = useState(() => {
    const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 2);
    return d.toISOString().slice(0, 16);
  });
  const [attendees, setAttendees] = useState(40);
  const [purpose, setPurpose] = useState("Academic");

  return (
    <form
      className="grid grid-cols-12 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          resourceId,
          title,
          departmentId: dept,
          requestedBy: currentUser.name,
          role: currentUser.role,
          start: new Date(start).toISOString(),
          end: new Date(end).toISOString(),
          attendees,
          purpose,
        });
      }}
    >
      <Field label="Resource" className="col-span-12 md:col-span-6">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
          {resources.map((r) => <option key={r.id} value={r.id}>{r.code} — {r.name}</option>)}
        </select>
      </Field>
      <Field label="Title" className="col-span-12 md:col-span-6">
        <input className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Department" className="col-span-12 md:col-span-4">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={dept} onChange={(e) => setDept(e.target.value)}>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
        </select>
      </Field>
      <Field label="Start" className="col-span-6 md:col-span-4">
        <input type="datetime-local" className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={start} onChange={(e) => setStart(e.target.value)} />
      </Field>
      <Field label="End" className="col-span-6 md:col-span-4">
        <input type="datetime-local" className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={end} onChange={(e) => setEnd(e.target.value)} />
      </Field>
      <Field label="Attendees" className="col-span-6 md:col-span-3">
        <input type="number" min={1} className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={attendees} onChange={(e) => setAttendees(parseInt(e.target.value || "0", 10))} />
      </Field>
      <Field label="Purpose" className="col-span-6 md:col-span-9">
        <input className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={purpose} onChange={(e) => setPurpose(e.target.value)} />
      </Field>
      <div className="col-span-12 mt-1 flex items-center justify-end gap-1.5">
        <SmallButton variant="secondary" onClick={onCancel}>Cancel</SmallButton>
        <SmallButton>Submit</SmallButton>
      </div>
      <div className="col-span-12 text-[11px] text-slate-500">Simulates: POST /api/bookings (Java Spring Boot) → validates conflicts → persists to DB.</div>
    </form>
  );
}

function ResourceForm({ initial, departments, onSubmit, onCancel }: {
  initial?: Resource;
  departments: Department[];
  onSubmit: (r: Partial<Resource>) => void;
  onCancel: () => void;
}) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<ResourceType>(initial?.type ?? "CLASSROOM");
  const [dept, setDept] = useState(initial?.departmentId ?? departments[0].id);
  const [location, setLocation] = useState(initial?.location ?? "");
  const [capacity, setCapacity] = useState<number | undefined>(initial?.capacity);
  const [status, setStatus] = useState<ResourceStatus>(initial?.status ?? "AVAILABLE");
  const [value, setValue] = useState(initial?.value ?? 100000);
  const [condition, setCondition] = useState(initial?.condition ?? 90);
  const [acquiredOn, setAcquiredOn] = useState(initial?.acquiredOn ?? new Date().toISOString().slice(0, 10));

  return (
    <form
      className="grid grid-cols-12 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const payload: Partial<Resource> = {
          ...(initial ?? {}),
          code, name, type, departmentId: dept, location, capacity, status,
          value, condition, acquiredOn,
        };
        onSubmit(payload);
      }}
    >
      <Field label="Code" className="col-span-6 md:col-span-3"><input className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={code} onChange={(e) => setCode(e.target.value)} required /></Field>
      <Field label="Name" className="col-span-6 md:col-span-5"><input className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={name} onChange={(e) => setName(e.target.value)} required /></Field>
      <Field label="Type" className="col-span-6 md:col-span-4">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={type} onChange={(e) => setType(e.target.value as ResourceType)}>
          {(["CLASSROOM", "LAB", "AUDITORIUM", "EQUIPMENT", "LIBRARY", "VEHICLE"] as ResourceType[]).map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Department" className="col-span-6 md:col-span-4">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={dept} onChange={(e) => setDept(e.target.value)}>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
        </select>
      </Field>
      <Field label="Location" className="col-span-6 md:col-span-4"><input className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
      <Field label="Capacity" className="col-span-6 md:col-span-4"><input type="number" className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={capacity ?? ""} onChange={(e) => setCapacity(e.target.value ? parseInt(e.target.value, 10) : undefined)} /></Field>
      <Field label="Status" className="col-span-6 md:col-span-3">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={status} onChange={(e) => setStatus(e.target.value as ResourceStatus)}>
          {(["AVAILABLE", "BOOKED", "MAINTENANCE", "OUT_OF_SERVICE"] as ResourceStatus[]).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Value (₹)" className="col-span-6 md:col-span-3"><input type="number" className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={value} onChange={(e) => setValue(parseInt(e.target.value || "0", 10))} /></Field>
      <Field label="Condition (%)" className="col-span-6 md:col-span-3"><input type="number" min={0} max={100} className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={condition} onChange={(e) => setCondition(parseInt(e.target.value || "0", 10))} /></Field>
      <Field label="Acquired On" className="col-span-6 md:col-span-3"><input type="date" className="h-8 w-full rounded border border-slate-300 px-2 text-[12px]" value={acquiredOn} onChange={(e) => setAcquiredOn(e.target.value)} /></Field>

      <div className="col-span-12 mt-1 flex items-center justify-end gap-1.5">
        <SmallButton variant="secondary" onClick={onCancel}>Cancel</SmallButton>
        <SmallButton>Save</SmallButton>
      </div>
      <div className="col-span-12 text-[11px] text-slate-500">Simulates: PUT /api/resources (Java DAO with JDBC/Hibernate) → triggers audit log.</div>
    </form>
  );
}

function QuickMaintForm({ resources, departments, onCreate, currentUser, defaultResourceId }: {
  resources: Resource[];
  departments: Department[];
  onCreate: (payload: Omit<MaintenanceRequest, "id" | "createdOn" | "status">) => void;
  currentUser: User;
  defaultResourceId?: string;
}) {
  const [resourceId, setResourceId] = useState(defaultResourceId ?? resources[0].id);
  const [dept, setDept] = useState(currentUser.departmentId);
  const [issue, setIssue] = useState("Describe the issue…");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [assignedTo, setAssignedTo] = useState<string | undefined>(undefined);
  const [cost, setCost] = useState<number | undefined>(undefined);

  return (
    <form
      className="grid grid-cols-12 gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onCreate({
          resourceId,
          reportedBy: currentUser.name,
          departmentId: dept,
          issue,
          priority,
          assignedTo,
          costEstimate: cost,
        });
      }}
    >
      <Field label="Resource" className="col-span-12">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
          {resources.map((r) => <option key={r.id} value={r.id}>{r.code} — {r.name}</option>)}
        </select>
      </Field>
      <Field label="Department" className="col-span-6">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={dept} onChange={(e) => setDept(e.target.value)}>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
        </select>
      </Field>
      <Field label="Priority" className="col-span-6">
        <select className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {(["LOW", "MEDIUM", "HIGH", "URGENT"] as Priority[]).map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </Field>
      <Field label="Issue" className="col-span-12">
        <textarea className="min-h-[64px] w-full rounded border border-slate-300 bg-white p-2 text-[12px]" value={issue} onChange={(e) => setIssue(e.target.value)} />
      </Field>
      <Field label="Assign To" className="col-span-6">
        <input className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" placeholder="Technician name" value={assignedTo ?? ""} onChange={(e) => setAssignedTo(e.target.value || undefined)} />
      </Field>
      <Field label="Est. Cost (₹)" className="col-span-6">
        <input type="number" className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[12px]" value={cost ?? ""} onChange={(e) => setCost(e.target.value ? parseInt(e.target.value, 10) : undefined)} />
      </Field>
      <div className="col-span-12 mt-1 flex items-center justify-end gap-1.5">
        <SmallButton>Submit Ticket</SmallButton>
      </div>
      <div className="col-span-12 text-[11px] text-slate-500">Simulates: POST /api/maintenance (Java service) → auto-notify via email/SMS gateway.</div>
    </form>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <div className="mb-1 text-[11px] text-slate-600">{label}</div>
      {children}
    </label>
  );
}