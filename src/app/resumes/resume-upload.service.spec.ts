import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  MAX_RESUME_SIZE,
  ResumeUploadEvent,
  ResumeUploadService,
  describeUploadError,
  validateResume
} from './resume-upload.service';

function fileOf(name: string, size: number, type = ''): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('validateResume', () => {
  it('accepts PDF, DOC and DOCX files', () => {
    expect(validateResume(fileOf('cv.pdf', 10))).toBeNull();
    expect(validateResume(fileOf('cv.DOC', 10))).toBeNull();
    expect(validateResume(fileOf('cv.docx', 10))).toBeNull();
  });

  it('rejects other file types', () => {
    expect(validateResume(fileOf('cv.png', 10))).toContain('PDF, DOC and DOCX');
  });

  it('rejects empty files and files over 5 MB', () => {
    expect(validateResume(fileOf('cv.pdf', 0))).toBe('The file is empty.');
    expect(validateResume(fileOf('cv.pdf', MAX_RESUME_SIZE + 1))).toContain('5 MB');
  });
});

describe('describeUploadError', () => {
  it('explains an unreachable server', () => {
    expect(describeUploadError(new HttpErrorResponse({ status: 0 }))).toContain("Couldn't reach");
  });

  it('uses the NestJS error message', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { statusCode: 400, message: 'Validation failed (current file type is image/png)' }
    });
    expect(describeUploadError(error)).toBe('Validation failed (current file type is image/png)');
  });
});

describe('ResumeUploadService', () => {
  let service: ResumeUploadService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ResumeUploadService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the file as the "resume" form field and reports the saved resume', () => {
    const file = fileOf('cv.pdf', 10, 'application/pdf');
    const events: ResumeUploadEvent[] = [];
    service.upload(file).subscribe((event) => events.push(event));

    const request = http.expectOne('/api/resumes/upload');
    expect(request.request.method).toBe('POST');
    expect((request.request.body as FormData).get('resume')).toBe(file);

    const saved = {
      id: 'abc',
      originalName: 'cv.pdf',
      storedName: 'abc.pdf',
      mimeType: 'application/pdf',
      size: 10,
      path: '/uploads/resumes/abc.pdf'
    };
    request.flush(saved);

    expect(events.at(-1)).toEqual({ type: 'done', resume: saved });
  });
});
