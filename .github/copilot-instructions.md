# Copilot instructions

Project context Copilot should apply to every session in this repository.

## Stack

- Framework: Astro (static output).
- Language: TypeScript.
- Styling: plain CSS in the base layout.

## Conventions

- Keep components small and focused.
- Prefer semantic HTML and accessible markup.
- Do not close, or add closing keywords for, the exercise walkthrough issue (issue #1) in any pull request. The exercise's GitHub Actions workflows manage that issue. When you open a pull request for app work, link only the specific app work-item issue you are implementing.

## Persistence and hydration rules

- Persist bookmarks as JSON in `localStorage` under the `mona-bookmarks` key.
- Access `localStorage` and other browser-only APIs only in an Astro client-side `<script>` or behind a `client:load` boundary; never access them in component frontmatter or during the static build.
- Treat stored data as untrusted: validate and normalize loaded records before rendering them.
