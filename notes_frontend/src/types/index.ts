/**
 * Domain types for the NoteSync Pro application.
 *
 * Contracts:
 * - Note: Represents a persisted note with id, title, content, tags, timestamps.
 * - Tag: Represents a tag with id and name.
 * - AuthTokens: Access token returned from login/register.
 * - User: Basic user information.
 * - ApiError: Structured error from the backend.
 */

/** A single note entity returned by the backend */
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  user_id?: string;
}

/** Request payload to create a note */
export interface CreateNoteRequest {
  title: string;
  content: string;
  tags?: string[];
}

/** Request payload to update a note */
export interface UpdateNoteRequest {
  title?: string;
  content?: string;
  tags?: string[];
}

/** A tag entity */
export interface Tag {
  id: string;
  name: string;
}

/** Authentication tokens returned by login/register */
export interface AuthTokens {
  access_token: string;
  token_type: string;
}

/** User info */
export interface User {
  id: string;
  username: string;
  email: string;
}

/** Structured API error */
export interface ApiError {
  detail: string;
  status: number;
}

/** Login request payload */
export interface LoginRequest {
  username: string;
  password: string;
}

/** Register request payload */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}
