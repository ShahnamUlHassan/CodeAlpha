/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, SlidersHorizontal, Calendar, Tag, AlertCircle, FileText } from 'lucide-react';
import { Priority, CATEGORIES } from '../types';

interface TaskInputProps {
  onAddTask: (task: {
    title: string;
    category: string;
    priority: Priority;
    dueDate?: string;
    notes?: string;
  }) => void;
}

export default function TaskInput({ onAddTask }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('General');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [showOptions, setShowOptions] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title: title.trim(),
      category,
      priority,
      dueDate: dueDate || undefined,
      notes: notes.trim() || undefined,
    });

    // Reset fields
    setTitle('');
    setDueDate('');
    setNotes('');
    setCategory('General');
    setPriority('medium');
    setShowOptions(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E5E5EA] rounded-3xl p-6 transition-all">
      <div className="flex gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to get done today?"
          className="flex-1 bg-[#F2F2F7] hover:bg-[#E5E5EA]/50 focus:bg-white border border-transparent focus:border-[#AEAEB2] rounded-2xl px-5 py-3.5 text-sm focus:outline-none transition-all placeholder-[#8E8E93] text-[#1C1C1E] font-medium"
          id="task-title-input"
          required
        />
        
        <button
          type="button"
          onClick={() => setShowOptions(!showOptions)}
          className={`px-4 py-3.5 rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
            showOptions 
              ? 'border-black bg-black text-white' 
              : 'border-[#E5E5EA] hover:border-[#AEAEB2] bg-[#FBFBFD] text-[#8E8E93]'
          }`}
          title="More options"
          id="toggle-options-btn"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        <button
          type="submit"
          className="bg-black hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed text-white px-7 py-3.5 rounded-full flex items-center gap-2 font-medium text-sm transition-all cursor-pointer"
          disabled={!title.trim()}
          id="add-task-btn"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add</span>
        </button>
      </div>

      {showOptions && (
        <div className="mt-5 pt-5 border-t border-[#E5E5EA] grid grid-cols-1 md:grid-cols-3 gap-5 animate-fadeIn" id="task-options-panel">
          <div>
            <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-[#AEAEB2]" />
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#AEAEB2] focus:bg-white transition-all cursor-pointer font-medium"
              id="category-select"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 text-[#AEAEB2]" />
              Priority
            </label>
            <div className="grid grid-cols-3 gap-1.5" id="priority-options">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-xs font-semibold border text-center capitalize transition-all cursor-pointer ${
                    priority === p
                      ? p === 'high'
                        ? 'border-[#FF3B30]/30 bg-[#FF3B30]/10 text-[#FF3B30]'
                        : p === 'medium'
                        ? 'border-[#FF9500]/30 bg-[#FF9500]/10 text-[#FF9500]'
                        : 'border-[#007AFF]/30 bg-[#007AFF]/10 text-[#007AFF]'
                      : 'border-[#E5E5EA] hover:border-[#AEAEB2] bg-transparent text-[#8E8E93]'
                  }`}
                  id={`priority-${p}-btn`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#AEAEB2]" />
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-[#F2F2F7] border border-[#E5E5EA] rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#AEAEB2] focus:bg-white transition-all cursor-pointer text-[#1C1C1E] font-medium"
              id="due-date-input"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-[#AEAEB2]" />
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add details details or sub-steps..."
              rows={2}
              className="w-full bg-[#F2F2F7] hover:bg-[#E5E5EA]/50 focus:bg-white border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-2xl px-4 py-2.5 text-xs focus:outline-none transition-all placeholder-[#8E8E93] text-[#1C1C1E] resize-none"
              id="notes-input"
            />
          </div>
        </div>
      )}
    </form>
  );
}
