'use client';

import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { 
  Plus, Trash2, LogOut, ChevronLeft, ChevronRight, 
  Check, Loader2, Search, Filter, Edit2, X, Save, CheckSquare 
} from "lucide-react";

// --- Toast Notification Component ---
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium flex items-center gap-2 animate-slide-up z-50 ${
      type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`}>
      {type === 'success' ? <CheckSquare className="w-5 h-5"/> : <X className="w-5 h-5"/>}
      {message}
    </div>
  );
};

export default function TaskPage() {
    // --- State ---
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{msg: string, type: 'success'|'error'} | null>(null);
    const router = useRouter();

    // Query Params
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState(''); 

    // Inputs
    const [newTask, setNewTask] = useState('');
    const [editingTask, setEditingTask] = useState<{id: string, title: string} | null>(null);

    // --- Helpers ---
    const showToast = (msg: string, type: 'success'|'error' = 'success') => {
        setToast({ msg, type });
    };

    // --- API Calls ---
    const fetchTasks = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ 
                page: page.toString(), 
                limit: '5' 
            });
            
            if (search) query.append('search', search);
            if (statusFilter) query.append('status', statusFilter);

            const { data } = await api.get(`/tasks?${query.toString()}`);
            setTasks(data.data);
        } catch (error) {
            // console.error(error); 
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchTasks(), 300);
        return () => clearTimeout(timer);
    }, [page, search, statusFilter]);

    // 1. ADD TASK
    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.trim()) return;
        try {
            await api.post('/tasks', { title: newTask });
            setNewTask('');
            fetchTasks();
            showToast('Task added successfully!');
        } catch { showToast('Failed to add task', 'error'); }
    };

    // 2. DELETE TASK
    const deleteTask = async (id: string) => {
        if(!confirm("Delete this task?")) return;
        try {
            await api.delete(`/tasks/${id}`);
            fetchTasks();
            showToast('Task deleted');
        } catch { showToast('Failed to delete', 'error'); }
    };

    // 3. TOGGLE STATUS
    const toggleStatus = async (task: any) => {
        const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
        // Optimistic UI Update
        setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
        
        try {
            await api.patch(`/tasks/${task.id}`, { status: newStatus });
        } catch {
            fetchTasks(); 
            showToast('Failed to update status', 'error');
        }
    };

    // 4. EDIT TASK
    const startEdit = (task: any) => setEditingTask({ id: task.id, title: task.title });
    
    const saveEdit = async () => {
        if (!editingTask || !editingTask.title.trim()) return;
        try {
            await api.patch(`/tasks/${editingTask.id}`, { title: editingTask.title });
            setEditingTask(null);
            fetchTasks();
            showToast('Task updated!');
        } catch { showToast('Failed to edit', 'error'); }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* Navbar */}
            <nav className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-600 p-2 rounded-lg">
                        <CheckSquare className="text-white w-5 h-5" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">TaskMaster</h1>
                </div>
                <button onClick={() => { localStorage.clear(); router.push('/login'); }} 
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors border px-3 py-1.5 rounded-lg hover:bg-gray-50">
                    <LogOut className="w-4 h-4" /> Logout
                </button>
            </nav>

            <main className="max-w-3xl mx-auto p-6">
                
                {/* --- CONTROLS --- */}
                <div className="bg-white rounded-xl shadow-sm border p-6 mb-6 space-y-4">
                    
                    {/* Add Task */}
                    <form onSubmit={addTask} className="flex gap-3">
                        <input 
                            type="text" 
                            placeholder="Add a new task..." 
                            value={newTask}
                            onChange={(e) => setNewTask(e.target.value)}
                            // VISIBILITY FIX: text-black bg-white
                            className="flex-1 text-black bg-white placeholder:text-gray-400 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm"
                        />
                        <button 
    type="submit" 
    disabled={!newTask.trim()} 
    // CHANGE: Adjusted padding (px-4 for mobile, sm:px-6 for desktop)
    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 sm:px-6 py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shrink-0"
>
    <Plus className="w-5 h-5" />
    
    {/* CHANGE: Text is hidden on mobile, visible on tablet/desktop */}
    <span className="hidden sm:inline">Add</span>
</button>
                    </form>

                    {/* Filters & Search - RESPONSIVE FIX: flex-col sm:flex-row */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                            <input 
                                type="text" 
                                placeholder="Search tasks..." 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                // VISIBILITY FIX: text-black bg-white
                                className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-black bg-white transition-all"
                            />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                            <select 
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                // VISIBILITY FIX: text-black bg-white
                                className="pl-9 pr-8 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-black appearance-none cursor-pointer transition-all w-full sm:w-auto"
                            >
                                <option value="">All Tasks</option>
                                <option value="TODO">To Do</option>
                                <option value="DONE">Completed</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* --- TASK LIST --- */}
                <div className="space-y-3">
                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
                    ) : tasks.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                            <p className="text-gray-500">No tasks found.</p>
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <div key={task.id} className={`group bg-white p-4 rounded-xl border transition-all flex items-center gap-3 sm:gap-4 ${task.status === 'DONE' ? 'bg-gray-50 border-gray-100 opacity-75' : 'border-gray-200 hover:border-indigo-300 shadow-sm'}`}>
                                
                                {/* CHECKBOX (Square) */}
                                <button 
                                    onClick={() => toggleStatus(task)}
                                    title={task.status === 'DONE' ? "Mark as Incomplete" : "Mark as Done"}
                                    className={`w-6 h-6 shrink-0 rounded flex items-center justify-center transition-all duration-200 border-2 ${
                                        task.status === 'DONE' 
                                            ? 'bg-green-500 border-green-500' 
                                            : 'bg-white border-gray-300 hover:border-indigo-500'
                                    }`}
                                >
                                    {task.status === 'DONE' && <Check className="w-4 h-4 text-white font-bold" />}
                                </button>

                                {/* Task Content */}
                                <div className="flex-1 min-w-0"> {/* min-w-0 prevents text overflow on mobile */}
                                    {editingTask?.id === task.id ? (
                                        <div className="flex gap-2">
                                            <input 
                                                autoFocus
                                                type="text" 
                                                value={editingTask.title}
                                                // TS FIX: Check prev state before spreading
                                                onChange={(e) => setEditingTask(prev => prev ? { ...prev, title: e.target.value } : null)}
                                                // VISIBILITY FIX
                                                className="flex-1 border border-indigo-300 rounded px-3 py-2 text-sm outline-none text-black bg-white shadow-sm"
                                                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                                            />
                                            <button onClick={saveEdit} className="text-green-600 hover:bg-green-50 p-2 rounded transition-colors"><Save className="w-5 h-5"/></button>
                                            <button onClick={() => setEditingTask(null)} className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"><X className="w-5 h-5"/></button>
                                        </div>
                                    ) : (
                                        <span 
                                            onClick={() => toggleStatus(task)}
                                            className={`text-base sm:text-lg transition-all cursor-pointer select-none block truncate ${
                                                task.status === 'DONE' ? 'text-gray-400 line-through decoration-2 decoration-gray-300' : 'text-gray-800'
                                            }`}
                                        >
                                            {task.title}
                                        </span>
                                    )}
                                </div>

                                {/* Actions - RESPONSIVE FIX */}
                                {/* on Mobile: Opacity 100 (Always visible) */}
                                {/* on Desktop (sm): Opacity 0 (Hidden until hover) */}
                                <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => startEdit(task)} className="text-gray-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-indigo-50 transition-colors" title="Edit">
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => deleteTask(task.id)} className="text-gray-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* --- PAGINATION --- */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                    <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm">
                        <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Page {page}</span>
                    <button onClick={() => setPage(p => p + 1)} disabled={tasks.length < 5} className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm">
                        Next <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

            </main>
        </div>
    );
}