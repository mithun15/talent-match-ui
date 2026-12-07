import { TestBed } from '@angular/core/testing';
import { provideCopilotKit } from '@copilotkit/angular';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideCopilotKit({ runtimeUrl: '/api/copilotkit' })],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the CopilotKit chat sidebar', () => {
    const fixture = TestBed.createComponent(App);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('copilot-sidebar')).not.toBeNull();
  });
});
