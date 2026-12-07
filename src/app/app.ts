import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CopilotSidebar } from '@copilotkit/angular';
import { ResumeUpload } from './resumes/resume-upload';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CopilotSidebar, ResumeUpload],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
