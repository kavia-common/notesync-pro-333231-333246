"use client";

/**
 * NoteEditor — Right panel for editing the selected note with autosave.
 *
 * Flow: NoteEditFlow
 * Contract:
 * - Input: selectedNote, onUpdate callback, onDelete callback, onRefreshTags
 * - Output: Editable title, content, tags with autosave indicator
 * - Side effects: Calls onUpdate via autosave debounce
 *
 * Invariants:
 * - Local state syncs from selectedNote when note id changes
 * - Autosave triggers only after user edits (not on initial load)
 * - Tags are managed as comma-separated input
 */

import React, { useState, useEffect, useCallback } from "react";
import type { Note, UpdateNoteRequest } from "@/types";
import { useAutosave } from "@/hooks/useAutosave";

interface NoteEditorProps {
  note: Note | null;
  onUpdate: (data: UpdateNoteRequest) => Promise<Note | null>;
  onDelete: () => Promise<boolean>;
  onRefreshTags: () => Promise<void>;
  onBack: () => void;
}

// PUBLIC_INTERFACE
/**
 * Editor component for a single note with title, content, tags editing and autosave.
 * Shows empty state when no note is selected.
 */
export default function NoteEditor({
  note,
  onUpdate,
  onDelete,
  onRefreshTags,
  onBack,
}: NoteEditorProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [hasEdited, setHasEdited] = useState(false);

  // Sync local state when selected note changes
  useEffect(() => {
    if (note) {
      setTitle(note.title || "");
      setContent(note.content || "");
      setTagsInput((note.tags || []).join(", "));
      setHasEdited(false);
      setShowDeleteConfirm(false);
    }
  }, [note?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = useCallback(async () => {
    if (!note) return;
    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await onUpdate({
      title: title.trim() || "Untitled",
      content,
      tags: parsedTags,
    });
    await onRefreshTags();
  }, [note, title, content, tagsInput, onUpdate, onRefreshTags]);

  const { isSaving, lastSaved, error: saveError } = useAutosave(
    handleSave,
    1500,
    [title, content, tagsInput],
    hasEdited && note !== null
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    setHasEdited(true);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setHasEdited(true);
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagsInput(e.target.value);
    setHasEdited(true);
  };

  const handleDelete = async () => {
    const success = await onDelete();
    if (success) {
      setShowDeleteConfirm(false);
    }
  };

  // Empty state
  if (!note) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <p className="text-gray-400 text-lg">Select a note to edit</p>
          <p className="text-gray-300 text-sm mt-1">
            Or create a new one to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          {/* Back button on mobile */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
            onClick={onBack}
            aria-label="Back to notes list"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Save status */}
          <div className="text-xs text-gray-400 flex items-center gap-1">
            {isSaving && (
              <>
                <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            )}
            {!isSaving && saveError && (
              <span className="text-red-400">Save failed</span>
            )}
            {!isSaving && !saveError && lastSaved && (
              <span className="text-green-500">
                ✓ Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Manual save */}
          <button
            className="px-3 py-1.5 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50"
            onClick={handleSave}
            disabled={isSaving}
          >
            Save
          </button>

          {/* Delete */}
          {showDeleteConfirm ? (
            <div className="flex items-center gap-1">
              <button
                className="px-3 py-1.5 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                onClick={handleDelete}
              >
                Confirm
              </button>
              <button
                className="px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Delete note"
              title="Delete note"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Title input */}
      <div className="px-4 pt-4">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Note title..."
          className="w-full text-2xl font-semibold text-gray-900 placeholder-gray-300 border-none outline-none bg-transparent"
          aria-label="Note title"
        />
      </div>

      {/* Tags input */}
      <div className="px-4 pt-2 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <input
            type="text"
            value={tagsInput}
            onChange={handleTagsChange}
            placeholder="Add tags (comma-separated)..."
            className="flex-1 text-sm text-gray-600 placeholder-gray-300 border-none outline-none bg-transparent"
            aria-label="Note tags, comma-separated"
          />
        </div>
      </div>

      {/* Content textarea */}
      <div className="flex-1 p-4 overflow-hidden">
        <textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing..."
          className="w-full h-full text-gray-800 text-base leading-relaxed placeholder-gray-300 border-none outline-none resize-none bg-transparent"
          aria-label="Note content"
        />
      </div>
    </div>
  );
}
