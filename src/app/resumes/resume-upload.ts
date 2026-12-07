import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ACCEPTED_RESUME_EXTENSIONS,
  ResumeUploadService,
  UploadedResume,
  describeUploadError,
  validateResume
} from './resume-upload.service';

interface ResumeEntry {
  key: number;
  file: File;
  status: 'uploading' | 'done' | 'error';
  percent: number;
  error?: string;
  resume?: UploadedResume;
}

@Component({
  selector: 'app-resume-upload',
  templateUrl: './resume-upload.html'
})
export class ResumeUpload {
  private readonly uploads = inject(ResumeUploadService);
  private readonly destroyRef = inject(DestroyRef);
  private nextKey = 0;

  protected readonly entries = signal<ResumeEntry[]>([]);
  protected readonly dragging = signal(false);
  protected readonly accept = ACCEPTED_RESUME_EXTENSIONS.join(',');

  protected onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    input.value = ''; // lets the same file be picked again
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDragLeave(): void {
    this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.addFiles(event.dataTransfer?.files ?? null);
  }

  protected retry(entry: ResumeEntry): void {
    this.remove(entry);
    this.start(entry.file);
  }

  protected remove(entry: ResumeEntry): void {
    this.entries.update((list) => list.filter((item) => item.key !== entry.key));
  }

  protected formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private addFiles(files: FileList | null): void {
    for (const file of Array.from(files ?? [])) this.start(file);
  }

  private start(file: File): void {
    const key = this.nextKey++;
    const invalid = validateResume(file);

    this.entries.update((list) => [
      { key, file, status: invalid ? 'error' : 'uploading', percent: 0, error: invalid ?? undefined },
      ...list
    ]);
    if (invalid) return;

    // The backend takes one file per request, so each file is its own upload.
    this.uploads
      .upload(file)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (event) =>
          event.type === 'progress'
            ? this.patch(key, { percent: event.percent })
            : this.patch(key, { status: 'done', percent: 100, resume: event.resume }),
        error: (error: unknown) =>
          this.patch(key, { status: 'error', error: describeUploadError(error) })
      });
  }

  private patch(key: number, changes: Partial<ResumeEntry>): void {
    this.entries.update((list) =>
      list.map((item) => (item.key === key ? { ...item, ...changes } : item))
    );
  }
}
