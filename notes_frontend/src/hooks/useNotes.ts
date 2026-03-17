"use client";

/**
 * useNotes — Central hook for notes CRUD operations and state management.
 *
 * Flow: NotesCRUDFlow
 * Entrypoint: useNotes hook
 *
 * Contract:
 * - Outputs: notes list, selectedNote, loading/error states, CRUD functions
 * - Side effects: Calls backend API via api-client
 * - All mutations refresh the notes list
 *
 * Failure modes:
 * 1. Network failure → error state set, notes preserved
 * 2. Auth expired → api-client redirects to login
 * 3. Concurrent edits → last write wins
 */

import { useState, useEffect, useCallback } from "react";
import {
  fetchNotes,
  createNote,
  updateNote,
  deleteNote,
  fetchTags,
} from "@/lib/api-client";
import type {
  Note,
  CreateNoteRequest,
  UpdateNoteRequest,
  ApiError,
  Tag,
} from "@/types";

interface UseNotesReturn {
  notes: Note[];
  tags: Tag[];
  selectedNote: Note | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedTag: string | null;
  setSearchQuery: (q: string) => void;
  setSelectedTag: (tag: string | null) => void;
  selectNote: (note: Note | null) => void;
  createNewNote: () => Promise<Note | null>;
  updateSelectedNote: (data: UpdateNoteRequest) => Promise<Note | null>;
  deleteSelectedNote: () => Promise<boolean>;
  refreshNotes: () => Promise<void>;
  refreshTags: () => Promise<void>;
  clearError: () => void;
}

// PUBLIC_INTERFACE
/**
 * Hook that manages all notes state and operations.
 * Provides a unified interface for notes CRUD, filtering, and selection.
 */
export function useNotes(): UseNotesReturn {
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const refreshNotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchNotes(
        searchQuery || undefined,
        selectedTag || undefined
      );
      setNotes(data);
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      setError(apiErr?.detail || "Failed to load notes");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedTag]);

  const refreshTags = useCallback(async () => {
    try {
      const data = await fetchTags();
      setTags(data);
    } catch {
      // Tags are non-critical; silently degrade
      console.warn("[NotesCRUDFlow] Failed to load tags");
    }
  }, []);

  // Load notes whenever search or tag filter changes
  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  // Load tags on mount
  useEffect(() => {
    refreshTags();
  }, [refreshTags]);

  const selectNote = useCallback((note: Note | null) => {
    setSelectedNote(note);
  }, []);

  const createNewNote = useCallback(async (): Promise<Note | null> => {
    setError(null);
    try {
      const data: CreateNoteRequest = {
        title: "Untitled Note",
        content: "",
        tags: [],
      };
      const newNote = await createNote(data);
      await refreshNotes();
      await refreshTags();
      setSelectedNote(newNote);
      return newNote;
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      setError(apiErr?.detail || "Failed to create note");
      return null;
    }
  }, [refreshNotes, refreshTags]);

  const updateSelectedNote = useCallback(
    async (data: UpdateNoteRequest): Promise<Note | null> => {
      if (!selectedNote) return null;
      setError(null);
      try {
        const updated = await updateNote(selectedNote.id, data);
        setSelectedNote(updated);
        // Update the note in the list without full refresh
        setNotes((prev) =>
          prev.map((n) => (n.id === updated.id ? updated : n))
        );
        return updated;
      } catch (err: unknown) {
        const apiErr = err as ApiError;
        setError(apiErr?.detail || "Failed to update note");
        return null;
      }
    },
    [selectedNote]
  );

  const deleteSelectedNote = useCallback(async (): Promise<boolean> => {
    if (!selectedNote) return false;
    setError(null);
    try {
      await deleteNote(selectedNote.id);
      setSelectedNote(null);
      await refreshNotes();
      await refreshTags();
      return true;
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      setError(apiErr?.detail || "Failed to delete note");
      return false;
    }
  }, [selectedNote, refreshNotes, refreshTags]);

  return {
    notes,
    tags,
    selectedNote,
    isLoading,
    error,
    searchQuery,
    selectedTag,
    setSearchQuery,
    setSelectedTag,
    selectNote,
    createNewNote,
    updateSelectedNote,
    deleteSelectedNote,
    refreshNotes,
    refreshTags,
    clearError,
  };
}
