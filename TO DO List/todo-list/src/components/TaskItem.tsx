/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Edit2, Trash2, Calendar, FileText, ChevronDown, ChevronUp, X, Save } from 'lucide-react';
import { Task, Priority, CATEGORIES } from '../types';

interface TaskItemProps {
  key?: string;
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updatedFields: Partial<Task>) => void;
}

export default function TaskItem({ task, onToggleComplete, onDelete, onUpdate }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [editedCategory, setEditedCategory] = useState(task.category);
  const [editedPriority, setEditedPriority] = useState(task.priority);
  const [editedDueDate, setEditedDueDate] = useState(task.dueDate || '');
  const [editedNotes, setEditedNotes] = useState(task.notes || '');
  const [showNotes, setShowNotes] = useState(false);

  const handleSave = () => {
    if (!editedTitle.trim()) return;
    onUpdate(task.id, {
      title: editedTitle.trim(),
      category: editedCategory,
      priority: editedPriority,
      dueDate: editedDueDate || undefined,
      notes: editedNotes.trim() || undefined,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTitle(task.title);
    setEditedCategory(task.category);
    setEditedPriority(task.priority);
    setEditedDueDate(task.dueDate || '');
    setEditedNotes(task.notes || '');
    setIsEditing(false);
  };

  const priorityColors = {
    high: {
      bg: 'bg-[#FF3B30]/10',
      border: 'border-[#FF3B30]/20',
      text: 'text-[#FF3B30]',
      dot: 'bg-[#FF3B30]',
    },
    medium: {
      bg: 'bg-[#FF9500]/10',
      border: 'border-[#FF9500]/20',
      text: 'text-[#FF9500]',
      dot: 'bg-[#FF9500]',
    },
    low: {
      bg: 'bg-[#007AFF]/10',
      border: 'border-[#007AFF]/20',
      text: 'text-[#007AFF]',
      dot: 'bg-[#007AFF]',
    },
  };

  const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate + 'T23:59:59') < new Date();

  // Simple clean date formatter
  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`border rounded-3xl bg-white shadow-none group overflow-hidden transition-all ${
        task.completed 
          ? 'border-[#E5E5EA] opacity-60 bg-[#FBFBFD]' 
          : isOverdue 
          ? 'border-[#FF3B30]/30 shadow-sm shadow-[#FF3B30]/2' 
          : 'border-[#E5E5EA] hover:border-[#AEAEB2]'
      }`}
      id={`task-item-${task.id}`}
    >
      {isEditing ? (
        <div className="p-6 bg-[#FBFBFD]" id={`task-edit-form-${task.id}`}>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                Task Description
              </label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full bg-[#F2F2F7] border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none transition-all text-[#1C1C1E] font-medium"
                placeholder="Task description"
                id={`edit-title-${task.id}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                  Category
                </label>
                <select
                  value={editedCategory}
                  onChange={(e) => setEditedCategory(e.target.value)}
                  className="w-full bg-[#F2F2F7] border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-xl px-3.5 py-2 text-xs focus:outline-none cursor-pointer font-medium"
                  id={`edit-cat-${task.id}`}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                  Priority
                </label>
                <select
                  value={editedPriority}
                  onChange={(e) => setEditedPriority(e.target.value as Priority)}
                  className="w-full bg-[#F2F2F7] border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-xl px-3.5 py-2 text-xs focus:outline-none cursor-pointer font-medium"
                  id={`edit-priority-${task.id}`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={editedDueDate}
                onChange={(e) => setEditedDueDate(e.target.value)}
                className="w-full bg-[#F2F2F7] border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-xl px-3.5 py-2 text-xs text-[#1C1C1E] font-medium"
                id={`edit-duedate-${task.id}`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                Notes
              </label>
              <textarea
                value={editedNotes}
                onChange={(e) => setEditedNotes(e.target.value)}
                rows={2}
                placeholder="Details..."
                className="w-full bg-[#F2F2F7] border border-[#E5E5EA] focus:border-[#AEAEB2] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none resize-none"
                id={`edit-notes-${task.id}`}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E5EA]">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#8E8E93] hover:text-black rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                id={`cancel-edit-${task.id}`}
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!editedTitle.trim()}
                className="px-4 py-2 bg-black hover:opacity-90 disabled:opacity-30 text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                id={`save-edit-${task.id}`}
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="p-6 flex items-start gap-6">
            {/* Clean Minimalism Checkbox */}
            <button
              onClick={() => onToggleComplete(task.id)}
              className={`mt-0.5 h-6 w-6 rounded-lg border-2 flex items-center justify-center cursor-pointer select-none transition-all ${
                task.completed
                  ? 'bg-black border-black text-white'
                  : 'bg-white border-[#E5E5EA] hover:border-[#101010]/50 text-transparent hover:text-gray-300'
              }`}
              title={task.completed ? "Mark as active" : "Mark as completed"}
              id={`checkbox-${task.id}`}
            >
              <Check className={`h-3 w-3 stroke-[3] transition-transform ${task.completed ? 'scale-100' : 'scale-0 hover:scale-100'}`} />
            </button>

            {/* Task View Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                {/* Priority Badge */}
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${priorityColors[task.priority].bg} ${priorityColors[task.priority].border} ${priorityColors[task.priority].text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${priorityColors[task.priority].dot}`} />
                  {task.priority}
                </span>

                {/* Category Badge */}
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F2F2F7] text-[#8E8E93] text-[10px] font-bold uppercase tracking-wider">
                  {task.category}
                </span>

                {/* Due Date Indicator */}
                {task.dueDate && (
                  <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                    task.completed 
                      ? 'bg-[#F2F2F7] text-[#AEAEB2]' 
                      : isOverdue 
                      ? 'bg-[#FF3B30]/15 text-[#FF3B30] animate-pulse' 
                      : 'bg-black/5 text-black'
                  }`}>
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(task.dueDate)}</span>
                    {isOverdue && <span className="text-[9px] font-black text-[#FF3B30] ml-1">Overdue</span>}
                  </span>
                )}
              </div>

              {/* Title Text */}
              <h3 
                className={`text-sm md:text-base font-medium leading-snug break-words select-all ${
                  task.completed 
                    ? 'text-[#8E8E93] line-through' 
                    : 'text-[#1C1C1E]'
                }`}
                id={`title-text-${task.id}`}
              >
                {task.title}
              </h3>

              {/* Toggleable notes indicator */}
              {task.notes && (
                <button
                  onClick={() => setShowNotes(!showNotes)}
                  className="mt-2.5 text-xs text-[#8E8E93] hover:text-[#1C1C1E] flex items-center gap-1.5 font-bold transition-colors cursor-pointer"
                  id={`toggle-notes-${task.id}`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[200px] text-left">{showNotes ? 'Hide details' : 'Show details'}</span>
                  {showNotes ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>

            {/* Action buttons (Edit & Delete) */}
            <div className="flex gap-1 opacity-90 lg:opacity-0 group-hover:opacity-100 transition-opacity ml-2 self-start">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 hover:bg-[#F2F2F7] text-[#AEAEB2] hover:text-[#1C1C1E] rounded-xl transition-colors cursor-pointer"
                title="Edit task"
                id={`edit-btn-${task.id}`}
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 hover:bg-[#FF3B30]/10 text-[#AEAEB2] hover:text-[#FF3B30] rounded-xl transition-colors cursor-pointer"
                title="Delete task"
                id={`delete-btn-${task.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Expanded Notes Section with Motion */}
          <AnimatePresence>
            {showNotes && task.notes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="bg-[#FBFBFD] border-t border-[#E5E5EA] p-5"
                id={`notes-content-${task.id}`}
              >
                <p className="text-xs text-[#8E8E93] leading-relaxed whitespace-pre-wrap font-medium">
                  {task.notes}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
