"use client";

/**
 * NotesList — Center panel displaying the list of notes with search functionality.
 *
 * Flow: NotesListFlow
 * Contract:
 * - Input: notes array, selectedNote, search state, callbacks
 * - Output: Rendered searchable list of note cards
 * - Selecting a note triggers onSelectNote callback
 */

import React, { useState, useEffect } from "react";
import type { Note } from "@/types";

interface NotesListProps {
  notes: Note[];
  selectedNote: Note | null;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectNote: (note: Note) => void;
  onCreateNote: () => void;
  onOpenSidebar: () => void;
}

// PUBLIC_INTERFACE
/**
 * Displays a searchable, scrollable list of notes.
 * Highlights the currently selected note.
 */
export default function NotesList({
  notes,
  selectedNote,
  isLoading,
  searchQuery,
  onSearchChange,
  onSelectNote,
  onCreateNote,
  onOpenSidebar,
}: NotesListProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(localSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, onSearchChange]);

  // Sync external search changes
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  /**
   * Formats a date string into a user-friendly relative or absolute string.
   */
  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "";
    }
  };

  /**
   * Extracts a preview from note content (first 80 chars).
   */
  const getPreview = (content: string): string => {
    const clean = content.replace(/\n/g, " ").trim();
    return clean.length > 80 ? clean.slice(0, 80) + "…" : clean || "No content";
  };

  return (
    <div className="w-full lg:w-80 xl:w-96 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header with hamburger, search, and new note button */}
      <div className="p-3 border-b border-gray-200 space-y-2">
        <div className="flex items-center gap-2">
          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
            onClick={onOpenSidebar}
            aria-label="Open tags sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Search input */}
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search notes..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
              aria-label="Search notes"
            />
          </div>

          {/* New note button */}
          <button
            className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex-shrink-0"
            onClick={onCreateNote}
            aria-label="Create new note"
            title="New Note"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <p className="text-xs text-gray-400 px-1">
          {notes.length} {notes.length === 1 ? "note" : "notes"}
        </p>
      </div>

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && notes.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && notes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-sm">No notes found</p>
            <button
              className="mt-3 text-sm text-blue-500 hover:text-blue-600 font-medium"
              onClick={onCreateNote}
            >
              Create your first note
            </button>
          </div>
        )}

        {notes.map((note) => (
          <button
            key={note.id}
            className={`
              w-full text-left p-3 border-b border-gray-100
              transition-colors duration-100
              ${selectedNote?.id === note.id
                ? "bg-blue-50 border-l-2 border-l-blue-500"
                : "hover:bg-gray-50 border-l-2 border-l-transparent"
              }
            `}
            onClick={() => onSelectNote(note)}
          >
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {note.title || "Untitled"}
            </h3>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
              {getPreview(note.content)}
            </p>
            <div className="flex items-center justify-between mt-2">
              <div className="flex gap-1 flex-wrap">
                {note.tags?.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-block px-1.5 py-0.5 text-[10px] bg-cyan-50 text-cyan-700 rounded"
                  >
                    {tag}
                  </span>
                ))}
                {(note.tags?.length || 0) > 3 && (
                  <span className="text-[10px] text-gray-400">
                    +{note.tags.length - 3}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-gray-400 flex-shrink-0">
                {formatDate(note.updated_at)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
