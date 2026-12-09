import { HttpClient, HttpErrorResponse, HttpEvent, HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, filter, map } from 'rxjs';

import { environment } from '../../environments/environment';

/** What the resume backend (talent-match-ai/nest-backend) returns for a saved upload. */
export interface UploadedResume {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  path: string;
}

export type ResumeUploadEvent =
  | { type: 'progress'; percent: number }
  | { type: 'done'; resume: UploadedResume };

// Keep these in step with the backend's ResumeController validators.
export const MAX_RESUME_SIZE = 5 * 1024 * 1024;
export const ACCEPTED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];

/** Returns why the file can't be uploaded, or null when it looks acceptable. */
export function validateResume(file: File): string | null {
  const name = file.name.toLowerCase();
  if (!ACCEPTED_RESUME_EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return 'Only PDF, DOC and DOCX files are accepted.';
  }
  if (file.size === 0) return 'The file is empty.';
  if (file.size > MAX_RESUME_SIZE) return 'The file is larger than 5 MB.';
  return null;
}

/** Turns a failed upload into a message for the person who uploaded it. */
export function describeUploadError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'Upload failed.';
  if (error.status === 0) return "Couldn't reach the resume server. Is it running?";

  // NestJS errors look like { statusCode, message, error }, where message may be a list.
  const message: unknown = error.error?.message;
  if (Array.isArray(message)) return message.join(' ');
  if (typeof message === 'string' && message) return message;
  return `Upload failed (${error.status}).`;
}

@Injectable({ providedIn: 'root' })
export class ResumeUploadService {
  private readonly http = inject(HttpClient);

  upload(file: File): Observable<ResumeUploadEvent> {
    const body = new FormData();
    body.append('resume', file); // field name the backend's FileInterceptor reads

    return this.http
      .post<UploadedResume>(`${environment.apiBase}/api/resumes/upload`, body, {
        reportProgress: true,
        observe: 'events'
      })
      .pipe(
        map(toUploadEvent),
        filter((event): event is ResumeUploadEvent => event !== null)
      );
  }
}

function toUploadEvent(event: HttpEvent<UploadedResume>): ResumeUploadEvent | null {
  if (event.type === HttpEventType.UploadProgress) {
    const percent = event.total ? Math.round((event.loaded / event.total) * 100) : 0;
    return { type: 'progress', percent };
  }
  if (event.type === HttpEventType.Response && event.body) {
    return { type: 'done', resume: event.body };
  }
  return null;
}
