import { provideHttpClient, withXhr } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCopilotKit } from '@copilotkit/angular';

import { environment } from '../environments/environment';
import { resumeSearchRenderer } from './resumes/resume-search-results';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // XHR instead of the default fetch backend: fetch can't report upload progress.
    provideHttpClient(withXhr()),
    // In development apiBase is empty, so the URL is relative and proxy.conf.json
    // forwards it to the agent server. A production build uses the CloudFront address.
    provideCopilotKit({
      runtimeUrl: `${environment.apiBase}/api/copilotkit`,
      // Hide the CopilotKit Inspector (kite button) that shows in development builds.
      enableInspector: false,
      // Shows the chunks behind each answer.
      renderToolCalls: [resumeSearchRenderer]
    })
  ]
};
