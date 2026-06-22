/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  ClipboardCheck, 
  Sparkles, 
  Trash2, 
  CheckCircle, 
  CircleDot, 
  AlertCircle,
  TrendingUp, 
  CalendarDays,
  Grid,
  Search,
  ArrowUpDown,
  ListTodo
} from 'lucide-react';
import { Task, Priority, FilterStatus, SortOption } from './types';
import TaskInput from './components/TaskInput';
import TaskItem from './components/TaskItem';

const LOCAL_STORAGE_KEY = 'todo_app_tasks';

const DEMO_TASKS: Omit<Task, 'id' | 'createdAt'>[] = [
  {
    title: 'Design high-fidelity user interface concepts',
    completed: false,
    category: 'Work',
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    notes: 'Look up Inter and Space Grotesk layout alignment examples.',
  },
  {
    title: 'Update daily grocery requirements',
    completed: false,
    category: 'Shopping',
    priority: 'low',
    notes: 'Buy almond milk, sourdough bread, avocados, and whole beans coffee.',
  },
  {
    title: 'Renew comprehensive insurance cover',
    completed: true,
    category: 'Finance',
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0], // Today
    notes: 'Confirm standard policy upgrades and submit updated address proofs.',
  },
  {
    title: 'Complete full-body therapeutic sequence',
    completed: false,
    category: 'Health',
    priority: 'medium',
    notes: 'Include 15 minutes of lower spine alignment sequences and breathing techniques.',
  }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sort, setSort] = useState<SortOption>('createdAt-desc');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<{ id: string; text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Initialize tasks from window localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setTasks(JSON.parse(stored));
      } else {
        // First-run experience: load default demo tasks
        loadDemoData();
      }
    } catch (e) {
      console.error('Failed to load tasks from localstorage:', e);
    }
  }, []);

  // Save tasks to localStorage on task updates
  const saveTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedTasks));
    } catch (e) {
      console.error('Failed to save tasks to localstorage:', e);
    }
  };

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToastMessage({ id, text, type });
  };

  // Automatically clear toast message after 3 seconds
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleAddTask = (newTaskData: {
    title: string;
    category: string;
    priority: Priority;
    dueDate?: string;
    notes?: string;
  }) => {
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 11),
      title: newTaskData.title,
      completed: false,
      createdAt: new Date().toISOString(),
      category: newTaskData.category,
      priority: newTaskData.priority,
      dueDate: newTaskData.dueDate,
      notes: newTaskData.notes,
    };

    const updated = [newTask, ...tasks];
    saveTasks(updated);
    showToast(`Task "${newTaskData.title.slice(0, 20)}${newTaskData.title.length > 20 ? '...' : ''}" created!`, 'success');
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find(t => t.id === id);
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
    if (target) {
      showToast('Task removed deleted.', 'info');
    }
  };

  const handleToggleComplete = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        const nextState = !t.completed;
        showToast(nextState ? 'Completed task! Keep it up!' : 'Task returned to Active.', 'success');
        return { ...t, completed: nextState };
      }
      return t;
    });
    saveTasks(updated);
  };

  const handleUpdateTask = (id: string, updatedFields: Partial<Task>) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return { ...t, ...updatedFields };
      }
      return t;
    });
    saveTasks(updated);
    showToast('Task updated successfully.', 'info');
  };

  const clearCompletedTasks = () => {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) return;
    const updated = tasks.filter((t) => !t.completed);
    saveTasks(updated);
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}!`, 'info');
  };

  const loadDemoData = () => {
    const initialTasks: Task[] = DEMO_TASKS.map((d, index) => ({
      ...d,
      id: `demo-${index}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date(Date.now() - index * 3600000).toISOString(), // Stagger times
    }));
    saveTasks(initialTasks);
  };

  // Get active unique categories
  const activeCategories = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach(t => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [tasks]);

  // Compute tasks count metrics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const highPriorityActive = tasks.filter((t) => !t.completed && t.priority === 'high').length;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, active, highPriorityActive, progressPercent };
  }, [tasks]);

  // Filters, Search and Sorting implementation
  const processedTasks = useMemo(() => {
    let result = [...tasks];

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.notes && t.notes.toLowerCase().includes(q)) ||
          t.category.toLowerCase().includes(q)
      );
    }

    // Filter by task status
    if (filter === 'active') {
      result = result.filter((t) => !t.completed);
    } else if (filter === 'completed') {
      result = result.filter((t) => t.completed);
    }

    // Filter by specific category
    if (categoryFilter !== 'all') {
      result = result.filter((t) => t.category === categoryFilter);
    }

    // Sort algorithm
    result.sort((a, b) => {
      if (sort === 'createdAt-desc') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sort === 'createdAt-asc') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sort === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sort === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      return 0;
    });

    return result;
  }, [tasks, filter, categoryFilter, searchQuery, sort]);

  // Current date for visual aesthetic
  const formattedToday = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  return (
    <div className="h-screen w-screen bg-[#F2F2F7] flex antialiased selection:bg-black selection:text-white p-4 lg:p-8 overflow-hidden" id="applet-container">
      
      {/* Dynamic Toast / Alerts Panel */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
            id="toast-notification"
          >
            <div className={`px-5 py-3 rounded-full shadow-lg border text-xs font-semibold flex items-center gap-2 bg-white text-gray-800 border-[#E5E5EA]`}>
              {toastMessage.type === 'success' && <CheckCircle className="h-4 w-4 text-emerald-500 stroke-[2.5]" />}
              {toastMessage.type === 'info' && <Sparkles className="h-4 w-4 text-[#1C1C1E]" />}
              {toastMessage.type === 'error' && <AlertCircle className="h-4 w-4 text-red-500" />}
              <span>{toastMessage.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Single-View Layout Panel */}
      <div className="flex w-full h-full bg-white rounded-[32px] lg:rounded-[40px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] border border-white overflow-hidden flex-col lg:flex-row" id="applet-body-container">
        
        {/* Sidebar */}
        <aside className="w-full lg:w-80 bg-[#FBFBFD] border-b lg:border-b-0 lg:border-r border-[#E5E5EA] p-6 lg:p-10 flex flex-col justify-between shrink-0 overflow-y-auto lg:overflow-y-visible">
          <div>
            <div className="mb-6 lg:mb-12 flex lg:flex-col items-center lg:items-start justify-between">
              <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white mb-0 lg:mb-6 shrink-0">
                <ListTodo className="h-6 w-6 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#1C1C1E] mt-1">Tasks</h1>
                <p className="text-[#8E8E93] text-sm mt-0.5 capitalize">{formattedToday}</p>
              </div>
            </div>

            {/* Navigation Tabs - Clean Minimalism */}
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0" id="status-tabs">
              <button
                onClick={() => { setFilter('all'); setCategoryFilter('all'); }}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap min-w-[120px] lg:min-w-0 ${
                  filter === 'all' && categoryFilter === 'all'
                    ? 'bg-white text-[#1C1C1E] shadow-xs border border-[#E5E5EA]'
                    : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                }`}
                id="sidebar-all-btn"
              >
                <div className={`w-2 h-2 rounded-full ${filter === 'all' ? 'bg-black' : 'bg-transparent'}`}></div>
                <span>All Tasks</span>
                <span className="ml-auto text-xs opacity-60 font-semibold">{stats.total}</span>
              </button>

              <button
                onClick={() => { setFilter('active'); }}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap min-w-[120px] lg:min-w-0 ${
                  filter === 'active'
                    ? 'bg-white text-[#1C1C1E] shadow-xs border border-[#E5E5EA]'
                    : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                }`}
                id="sidebar-active-btn"
              >
                <div className={`w-2 h-2 rounded-full ${filter === 'active' ? 'bg-amber-500' : 'bg-transparent'}`}></div>
                <span>Today</span>
                <span className="ml-auto text-xs opacity-60 font-semibold">{stats.active}</span>
              </button>

              <button
                onClick={() => { setFilter('completed'); }}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap min-w-[120px] lg:min-w-0 ${
                  filter === 'completed'
                    ? 'bg-white text-[#1C1C1E] shadow-xs border border-[#E5E5EA]'
                    : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                }`}
                id="sidebar-completed-btn"
              >
                <div className={`w-2 h-2 rounded-full ${filter === 'completed' ? 'bg-black' : 'bg-transparent'}`}></div>
                <span>Completed</span>
                <span className="ml-auto text-xs opacity-60 font-semibold">{stats.completed}</span>
              </button>
            </nav>

            {/* Category Filter Pills on Sidebar for pristine visual clutter-free details */}
            {activeCategories.length > 0 && (
              <div className="mt-8 hidden lg:block">
                <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider mb-3 px-4">Categories</p>
                <div className="space-y-1">
                  <button
                    onClick={() => setCategoryFilter('all')}
                    className={`w-full text-left px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      categoryFilter === 'all' ? 'bg-black/5 text-black font-bold' : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                    }`}
                  >
                    <span>All Categories</span>
                  </button>
                  {activeCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`w-full text-left px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        categoryFilter === cat ? 'bg-black/5 text-black font-bold' : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#F2F2F7] text-[9px] text-[#8E8E93] font-bold">
                        {tasks.filter(t => t.category === cat).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Daily Progress Module in Sidebar - Black aesthetics */}
          <div className="mt-6 lg:mt-auto p-6 bg-black rounded-3xl text-white">
            <p className="text-xs uppercase tracking-widest opacity-60 mb-2">Daily Progress</p>
            <div className="flex justify-between items-end mb-4">
              <span className="text-2xl font-semibold tracking-tight">{stats.progressPercent}%</span>
              <span className="text-[10px] opacity-60">{stats.completed} of {stats.total}</span>
            </div>
            <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-500 ease-out" 
                style={{ width: `${stats.progressPercent}%` }}
              />
            </div>
          </div>
        </aside>

        {/* Column Right (Main Content Component Area) */}
        <main className="flex-1 p-6 md:p-10 lg:p-16 flex flex-col justify-between overflow-y-auto" id="applet-body">
          
          <div>
            {/* Header Greeting */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 lg:mb-12">
              <div>
                <h2 className="text-3xl font-medium tracking-tight text-[#1C1C1E]">
                  Welcome back.
                </h2>
                <p className="text-[#8E8E93] mt-2 text-sm font-medium">
                  You have <span className="text-[#1C1C1E] font-bold">{stats.active} active tasks</span> remaining for today.
                </p>
              </div>
            </header>

            {/* Task Inputs Column */}
            <section id="form-section" className="mb-8">
              <TaskInput onAddTask={handleAddTask} />
            </section>

            {/* Task Control Filters Ribbon */}
            <section className="bg-white border-b border-[#E5E5EA] pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="controls-panel">
              {/* Search Engine Field */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#AEAEB2]" />
                <input
                  type="text"
                  placeholder="Search description or notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F2F2F7] hover:bg-[#E5E5EA]/40 focus:bg-white border border-transparent focus:border-[#AEAEB2] rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none transition-all placeholder-[#8E8E93] text-[#1C1C1E] font-medium"
                  id="search-input"
                />
              </div>

              {/* Mobile Category select (hidden on desktop sidebar) */}
              <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start lg:hidden">
                <span className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider flex items-center gap-1">
                  <Grid className="h-3 w-3" />
                  Category
                </span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-2.5 py-1.5 text-xs text-gray-700 font-semibold cursor-pointer focus:outline-none"
                  id="filter-category-select"
                >
                  <option value="all">All</option>
                  {activeCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort Dropdown Selector */}
              <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-start">
                <span className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider flex items-center gap-1 select-none">
                  <ArrowUpDown className="h-3 w-3" />
                  Sort By
                </span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-3 py-1.5 text-xs text-black font-semibold cursor-pointer focus:outline-none focus:border-[#AEAEB2]"
                  id="sort-select"
                >
                  <option value="createdAt-desc">Newest First</option>
                  <option value="createdAt-asc">Oldest First</option>
                  <option value="dueDate">Due Date</option>
                  <option value="priority">Priority Weight</option>
                </select>
              </div>
            </section>

            {/* Task Items List Module container with motion spacing */}
            <section id="tasks-list-container" className="space-y-4">
              <AnimatePresence mode="popLayout">
                {processedTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onDelete={handleDeleteTask}
                    onUpdate={handleUpdateTask}
                  />
                ))}
              </AnimatePresence>

              {/* Empty States Visuals */}
              {processedTasks.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-[#E5E5EA] rounded-3xl p-12 text-center bg-[#FBFBFD] flex flex-col items-center justify-center space-y-4"
                  id="empty-state-notice"
                >
                  <div className="bg-white border border-[#E5E5EA] h-12 w-12 rounded-2xl flex items-center justify-center shadow-xs text-[#AEAEB2]">
                    <ClipboardCheck className="h-6 w-6 stroke-[1.5]" />
                  </div>
                  <div className="max-w-xs space-y-1.5">
                    <h4 className="text-sm font-semibold text-[#1C1C1E]">No tasks found</h4>
                    <p className="text-xs text-[#8E8E93] leading-relaxed">
                      All criteria checked. Create a new task above or reset to the default pre-sets.
                    </p>
                  </div>
                  {tasks.length === 0 && (
                    <button
                      onClick={loadDemoData}
                      className="px-5 py-2.5 bg-black hover:opacity-90 text-white rounded-full text-xs font-semibold cursor-pointer transition-all"
                      id="empty-load-btn"
                    >
                      Load Preset Tasks
                    </button>
                  )}
                </motion.div>
              )}
            </section>
          </div>

          {/* Clean Minimalism Footer layout */}
          <footer className="mt-12 pt-8 border-t border-[#F2F2F7] flex flex-col sm:flex-row justify-between items-center gap-4 text-[#AEAEB2]" id="applet-footer">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>All changes synced to local storage</span>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={loadDemoData}
                className="text-xs hover:text-[#1C1C1E] transition-colors uppercase tracking-widest font-bold cursor-pointer"
                id="load-samples-btn"
              >
                Reset Samples
              </button>
              <button
                onClick={clearCompletedTasks}
                disabled={stats.completed === 0}
                className="text-xs hover:text-[#FF3B30] disabled:opacity-30 disabled:hover:text-[#AEAEB2] transition-[#FF3B30] uppercase tracking-widest font-bold cursor-pointer"
                id="clear-completed-btn"
              >
                Clear Completed
              </button>
            </div>
          </footer>

        </main>
      </div>
    </div>
  );
}
