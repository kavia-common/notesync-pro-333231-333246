"use client";

/**
 * TagsSidebar — Left panel displaying tags for filtering notes.
 *
 * Flow: TagsFilterFlow
 * Contract:
 * - Input: tags list, selectedTag, onSelectTag callback, onClose for mobile
 * - Output: Rendered sidebar with clickable tag items
 * - Selecting a tag filters the notes list; selecting again deselects
 */

import React from "react";
import type { Tag } from "@/types";

interface TagsSidebarProps {
  tags: Tag[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  onLogout: () => void;
}

// PUBLIC_INTERFACE
/**
 * Sidebar component displaying user info, tags for filtering, and logout.
 * Responsive: slides in as overlay on mobile, static on desktop.
 */
export default function TagsSidebar({
  tags,
  selectedTag,
  onSelectTag,
  isOpen,
  onClose,
  userName,
  onLogout,
}: TagsSidebarProps) {
  const handleTagClick = (tagName: string) => {
    if (selectedTag === tagName) {
      onSelectTag(null); // Deselect
    } else {
      onSelectTag(tagName);
    }
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white border-r border-gray-200
          flex flex-col
          transform transition-transform duration-200 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
        role="navigation"
        aria-label="Tags sidebar"
      >
        {/* Header with app name */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">
              NoteSync Pro
            </h1>
            <button
              className="lg:hidden p-1 rounded hover:bg-gray-100 text-gray-500"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-1 truncate">{userName}</p>
        </div>

        {/* Tags list */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="mb-2 px-2">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Tags
            </h2>
          </div>

          {/* All Notes button */}
          <button
            className={`
              w-full text-left px-3 py-2 rounded-lg text-sm mb-1
              transition-colors duration-150
              ${selectedTag === null
                ? "bg-blue-50 text-blue-700 font-medium"
                : "text-gray-700 hover:bg-gray-100"
              }
            `}
            onClick={() => onSelectTag(null)}
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              All Notes
            </span>
          </button>

          {/* Individual tags */}
          {tags.length === 0 && (
            <p className="px-3 py-2 text-sm text-gray-400 italic">
              No tags yet
            </p>
          )}
          {tags.map((tag) => (
            <button
              key={tag.id || tag.name}
              className={`
                w-full text-left px-3 py-2 rounded-lg text-sm mb-1
                transition-colors duration-150
                ${selectedTag === tag.name
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
                }
              `}
              onClick={() => handleTagClick(tag.name)}
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                {tag.name}
              </span>
            </button>
          ))}
        </div>

        {/* Logout button */}
        <div className="p-3 border-t border-gray-200">
          <button
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            onClick={onLogout}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
