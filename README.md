# TalentMatchUi

Talent Match is the Angular front end for an AI-powered resume search. Recruiters
upload resumes (PDF, DOC or DOCX, up to 5 MB each) and then ask an assistant in
plain language to find the candidates who fit a role. The assistant searches the
indexed resumes and answers with the best matches, along with the resume passages
(chunks) that back each answer.

It is built with Angular and [CopilotKit](https://www.copilotkit.ai/), and talks to
the agent and resume services in the sibling `talent-match-ai` project.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.4.

## Using the assistant

1. Start the app (see [Run with the LangChain agent](#run-with-the-langchain-agent))
   and open `http://localhost:4200`.
2. Upload one or more resumes with the upload box on the page, and wait for them to
   finish uploading and indexing.
3. Open the side chat with the chat launcher button at the bottom-right of the
   page. The **Talent Match Assistant** panel slides in from the right. Click
   outside the panel to close it.
4. Type a prompt and press Enter. Try this one:

   > Find candidates with experience in Angular and Node.js, and tell me why each one is a good fit.

   Other prompts that work well:

   - `Who has worked in the hospitality industry?`
   - `Show me candidates who know AWS and have a certification`

   Each answer includes a card showing the resume chunks the assistant retrieved,
   so you can check where a match came from.

## Run with the LangChain agent

Start the agent runtime in one terminal:

```bash
cd ../talent-match-ai
npm install
npm run dev
```

Then start the Angular app in another terminal:

```bash
npm start
```

The Angular dev server runs at `http://localhost:4200` and proxies
`/api/copilotkit` to the agent runtime at `http://localhost:8200`. The runtime
loads `OPENAI_API_KEY` from the agent project's `.env` file.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
