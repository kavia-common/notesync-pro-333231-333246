"use client";

/**
 * Dashboard — Main 3-panel layout orchestrator for the notes application.
 *
 * Flow: DashboardFlow
 * Entrypoint: Dashboard component
 *
 * Contract:
 * - Requires authenticated user (wrapped in ProtectedRoute)
 * - Renders: TagsSidebar (left), NotesList (center), NoteEditor (right)
 * - Manages panel visibility for responsive behavior
 *
 * Invariants:
 * - On desktop: all 3 panels visible simultaneously
 * - On mobile: shows list by default, editor on note select, sidebar as overlay
 * - All CRUD operations flow through useNotes hook
 */

import React, { useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/hooks/useNotes";
import TagsSidebar from "@/components/TagsSidebar";
import NotesList from "@/components/NotesList";
import NoteEditor from "@/components/NoteEditor";

type MobileView = "list" | "editor";

// PUBLIC_INTERFACE
/**
 * Main dashboard with responsive 3-panel layout.
 * Manages state coordination between tags sidebar, notes list, and note editor.
 */
export default function Dashboard() {
  const { user, logoutAction } = useAuth();
  const {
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
    refreshTags,
    clearError,
  } = useNotes();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("list");

  const handleSelectNote = useCallback(
    (note: typeof selectedNote) => {
      if (note) {
        selectNote(note);
        setMobileView("editor");
      }
    },
    [selectNote]
  );

  const handleBackToList = useCallback(() => {
    setMobileView("list");
  }, []);

  const handleCreateNote = useCallback(async () => {
    const newNote = await createNewNote();
    if (newNote) {
      setMobileView("editor");
    }
  }, [createNewNote]);

  const handleDeleteNote = useCallback(async (): Promise<boolean> => {
    const success = await deleteSelectedNote();
    if (success) {
      setMobileView("list");
    }
    return success;
  }, [deleteSelectedNote]);

  const userName = user?.username || user?.email || "User";

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Error banner */}
      {error && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-white px-4 py-2 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={clearError}
            className="ml-4 text-white hover:text-red-100"
            aria-label="Dismiss error"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Left panel: Tags Sidebar */}
      <TagsSidebar
        tags={tags}
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={userName}
        onLogout={logoutAction}
      />

      {/* Center panel: Notes List - visible on desktop always, on mobile when mobileView=list */}
      <div
        className={`
          ${mobileView === "list" ? "flex" : "hidden"} lg:flex
          flex-col h-full
        `}
      >
        <NotesList
          notes={notes}
          selectedNote={selectedNote}
          isLoading={isLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectNote={(note) => handleSelectNote(note)}
          onCreateNote={handleCreateNote}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
      </div>

      {/* Right panel: Note Editor - visible on desktop always, on mobile when mobileView=editor */}
      <div
        className={`
          ${mobileView === "editor" ? "flex" : "hidden"} lg:flex
          flex-1 flex-col h-full min-w-0
        `}
      >
        <NoteEditor
          note={selectedNote}
          onUpdate={updateSelectedNote}
          onDelete={handleDeleteNote}
          onRefreshTags={refreshTags}
          onBack={handleBackToList}
        />
      </div>
    </div>
  );
}
