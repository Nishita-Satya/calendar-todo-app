import { useMemo, useState, useEffect } from "react";
import { Trash, Plus } from "lucide-react";

function datesForMonth(year, monthIndex) {
  const date = new Date(year, monthIndex, 1);
  const days = [];
  while (date.getMonth() === monthIndex) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

function datesForWeekday(start, end, weekday) {
  const s = new Date(start);
  const e = new Date(end);
  const first = new Date(s);
  const diff = (weekday - first.getDay() + 7) % 7;
  first.setDate(first.getDate() + diff);
  const out = [];
  for (let d = new Date(first); d <= e; d.setDate(d.getDate() + 7)) {
    out.push(new Date(d));
  }
  return out;
}

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

function buildCalendar(year) {
  return MONTHS.map((monthName, idx) => ({
    name: `${monthName} ${year}`,
    year,
    monthIndex: idx,
    days: datesForMonth(year, idx),
  }));
}

export default function CalendarTodoList() {
  const YEARS = [2025, 2026, 2027];
  const [selectedYear, setSelectedYear] = useState(2025);

  const RANGE_START = useMemo(() => new Date("Aug 1, 2025"), []);
  const RANGE_END = useMemo(() => new Date("Dec 31, 2025"), []);

  // --- Load tasks & assignments from localStorage
  const [tasks, setTasks] = useState([]);
  const [assignments, setAssignments] = useState([]);
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    const savedAssignments = localStorage.getItem("assignments");
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedAssignments) setAssignments(JSON.parse(savedAssignments));
  }, []);
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("assignments", JSON.stringify(assignments));
  }, [assignments]);

  // --- Prefill Aug–Dec 2025 schedule (only if tasks empty at start)
  useEffect(() => {
    if (tasks.length === 0) {
      let id = 1;
      const make = (date, text, isClass = false) => ({
        id: id++,
        date: date.toDateString(),
        task: text,
        isClass,
      });
      const prefill = [];

      for (const d of datesForWeekday(RANGE_START, RANGE_END, 2)) {
        prefill.push(make(d, "Artificial Intelligence (Online) 1:00PM–2:15PM", true));
        prefill.push(make(d, "Theory Algorithms & Analysis (Online) 2:30PM–3:45PM", true));
        prefill.push(make(d, "Software Engineer Concepts (UH:106) 4:00PM–5:15PM", true));
      }
      for (const d of datesForWeekday(RANGE_START, RANGE_END, 4)) {
        prefill.push(make(d, "Artificial Intelligence (CGI:203) 1:00PM–2:15PM", true));
        prefill.push(make(d, "Theory Algorithms & Analysis (CGI:218) 2:30PM–3:45PM", true));
        prefill.push(make(d, "Software Engineer Concepts (UH:106) 4:00PM–5:15PM", true));
      }
      for (const d of datesForWeekday(RANGE_START, RANGE_END, 1))
        prefill.push(make(d, "Grocery Store 2:00PM–9:00PM"));
      for (const d of datesForWeekday(RANGE_START, RANGE_END, 5))
        prefill.push(make(d, "Grocery Store 2:00PM–9:00PM"));
      for (const d of datesForWeekday(RANGE_START, RANGE_END, 6))
        prefill.push(make(d, "Grocery Store 2:00PM–9:00PM"));

      setTasks(prefill);
    }
  }, [RANGE_START, RANGE_END, tasks.length]);

  const [selectedDate, setSelectedDate] = useState(null);

  // --- Dialog states
  const [showDialog, setShowDialog] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const [showAssignmentDialog, setShowAssignmentDialog] = useState(false);
  const [courseName, setCourseName] = useState("");
  const [assignmentName, setAssignmentName] = useState("");
  const [assignStartDate, setAssignStartDate] = useState("");
  const [assignDeadline, setAssignDeadline] = useState("");

  const holidays = [
    { date: "Sep 1, 2025", holiday: "Labor Day" },
    { date: "Nov 27, 2025", holiday: "Thanksgiving Day" },
    { date: "Dec 25, 2025", holiday: "Christmas Day" },
    { date: "Jan 1, 2026", holiday: "New Year's Day" },
  ];

  const calendarMonths = useMemo(() => buildCalendar(selectedYear), [selectedYear]);

  const fmt = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const dayAssignments = (date) => {
    const dayStr = date.toDateString();
    return assignments.filter((a) => new Date(a.deadlineISO).toDateString() === dayStr);
  };

  const dayTasks = (date) => tasks.filter((t) => t.date === date.toDateString());

  // --- Task Submit
  const handleTaskSubmit = (e) => {
    e.preventDefault();
    const dateObj = new Date(newDate + "T00:00:00");
    const item = {
      id: Date.now(),
      date: dateObj.toDateString(),
      task: `${newTask.trim()} ${newTime ? `(${newTime})` : ""}`,
      isClass: false,
    };
    setTasks((prev) => [...prev, item]);
    setShowDialog(false);
    setNewTask("");
    setNewDate("");
    setNewTime("");
  };

  // --- Assignment Submit
  const handleAssignmentSubmit = (e) => {
    e.preventDefault();
    const item = {
      id: Date.now(),
      course: courseName,
      task: assignmentName,
      startISO: assignStartDate,
      deadlineISO: assignDeadline,
    };
    setAssignments((prev) =>
      [...prev, item].sort((a, b) => a.deadlineISO.localeCompare(b.deadlineISO))
    );
    setShowAssignmentDialog(false);
    setCourseName("");
    setAssignmentName("");
    setAssignStartDate("");
    setAssignDeadline("");
  };

  return (
    <div className="min-h-screen bg-white text-blue-900 p-6">
      <div className="flex flex-col justify-center items-center mb-6 space-y-4">
        <h1 className="text-3xl font-bold">TO-DO Calendar</h1>
        <p className="text-sm text-blue-700">Manage your schedule and assignments easily.</p>
        {/* ✅ Year Selector */}
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="border px-3 py-2 rounded text-blue-900"
        >
          {YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3">
          {calendarMonths.map((month, midx) => (
            <div key={midx} className="mb-8">
              <h2 className="text-2xl font-bold text-center mb-2">{month.name}</h2>
              <div className="grid grid-cols-7 border border-gray-300">
                {["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((d) => (
                  <div key={d} className="p-2 border text-center font-semibold bg-gray-100">{d}</div>
                ))}
                {Array(month.days[0].getDay()).fill(null).map((_, i) => (
                  <div key={"empty"+i} className="border h-20"></div>
                ))}
                {month.days.map((d) => (
                  <div
                    key={d.toDateString()}
                    className="border h-20 p-1 cursor-pointer hover:bg-blue-50"
                    onClick={() => setSelectedDate(d)}
                  >
                    <p className="text-sm font-medium">{d.getDate()}</p>
                    <div className="text-xs text-blue-600">
                      {dayAssignments(d).length > 0 && `${dayAssignments(d).length} assignments `}
                      {dayTasks(d).length > 0 && `${dayTasks(d).length} tasks`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6 sticky top-6 self-start h-fit">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h2 className="text-lg font-semibold mb-3">📅 Public Holidays</h2>
            <ul className="space-y-2">
              {holidays.map((h, idx) => (
                <li key={idx} className="bg-white p-2 rounded shadow border border-blue-100">
                  <p className="font-medium">{h.holiday}</p>
                  <p className="text-xs text-blue-700">{h.date}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-2">
              <button onClick={() => setShowDialog(true)} className="w-full bg-blue-600 text-white px-3 py-2 rounded">
                <Plus className="h-4 w-4 mr-1 inline" /> Add Task
              </button>
              <button onClick={() => setShowAssignmentDialog(true)} className="w-full bg-blue-500 text-white px-3 py-2 rounded">
                <Plus className="h-4 w-4 mr-1 inline" /> Add Assignment
              </button>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h2 className="text-lg font-semibold mb-3">📝 Upcoming Assignments</h2>
            {assignments.length === 0 ? (
              <p className="text-sm text-gray-600">No assignments added yet.</p>
            ) : (
              <ul className="space-y-2">
                {assignments.map((a) => (
                  <li key={a.id} className="bg-white p-2 rounded shadow border border-blue-100 text-xs">
                    <p className="font-medium">{a.course}: {a.task}</p>
                    <p className="text-blue-700">Deadline: {fmt(a.deadlineISO)}</p>
                    <p>Start: {fmt(a.startISO)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Day Modal */}
      {selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-[600px] max-h-[80vh] overflow-y-auto shadow-lg">
            <h3 className="text-xl font-semibold mb-4">{fmt(selectedDate)}</h3>
            <div className="space-y-4">
              {dayTasks(selectedDate).map((t) => (
                <div
                  key={t.id}
                  className={`border rounded p-3 flex justify-between ${
                    t.isClass ? "bg-blue-100" :
                    t.task.includes("Grocery") ? "bg-green-100" : "bg-gray-100"
                  }`}
                >
                  <p className="font-medium">{t.task}</p>
                  <button onClick={() => setTasks((prev)=>prev.filter((x)=>x.id!==t.id))}>
                    <Trash className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              ))}
              {dayAssignments(selectedDate).map((a) => (
                <div key={a.id} className="border rounded p-3 bg-red-100 flex justify-between">
                  <div>
                    <p className="font-medium">{a.course}: {a.task}</p>
                    <p className="text-sm text-blue-700">Deadline: {fmt(a.deadlineISO)}</p>
                    <p className="text-sm">Start: {fmt(a.startISO)}</p>
                  </div>
                  <button onClick={() => setAssignments((prev)=>prev.filter((x)=>x.id!==a.id))}>
                    <Trash className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              ))}
              {dayTasks(selectedDate).length===0 && dayAssignments(selectedDate).length===0 && (
                <p className="text-gray-600">No tasks or assignments for this day.</p>
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setSelectedDate(null)} className="px-3 py-2 rounded border">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-80 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
            <form onSubmit={handleTaskSubmit}>
              <input type="text" placeholder="Task" value={newTask} onChange={(e)=>setNewTask(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
              <input type="date" value={newDate} onChange={(e)=>setNewDate(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
              <input type="time" value={newTime} onChange={(e)=>setNewTime(e.target.value)} className="border p-2 w-full mb-3 rounded" />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={()=>setShowDialog(false)} className="px-3 py-2 border rounded">Cancel</button>
                <button type="submit" className="bg-blue-600 text-white px-3 py-2 rounded">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAssignmentDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Add Assignment</h3>
            <form onSubmit={handleAssignmentSubmit}>
              <input type="text" placeholder="Course Name" value={courseName} onChange={(e)=>setCourseName(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
              <input type="text" placeholder="Assignment Name" value={assignmentName} onChange={(e)=>setAssignmentName(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={assignStartDate} onChange={(e)=>setAssignStartDate(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
                <input type="date" value={assignDeadline} onChange={(e)=>setAssignDeadline(e.target.value)} className="border p-2 w-full mb-3 rounded" required />
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={()=>setShowAssignmentDialog(false)} className="px-3 py-2 border rounded">Cancel</button>
                <button type="submit" className="bg-blue-600 text-white px-3 py-2 rounded">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
