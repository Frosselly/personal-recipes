# Requirements

_Last reviewed: 2026-12-02_

## Purpose

A recipe manager for one owner, with a public demo mode for visitors.

## Functional requirements

| ID   | Requirement                                                                                                       | Priority | Status |
| ---- | ----------------------------------------------------------------------------------------------------------------- | -------- | ------ |
| F-01 | The owner can create, view, edit and delete recipes                                                               | Must     | ✅     |
| F-02 | A recipe has title, description, author, prep time, cook time, servings, categories, ingredients, steps and notes | Must     | ✅     |
| F-03 | An ingredient has a name, amount and unit                                                                         | Must     | ✅     |
| F-04 | Ingredients and steps can be grouped into named subsections and keep their order                                  | Must     | ✅     |
| F-05 | A recipe has a cover image and steps can have images                                                              | Must     | ✅     |
| F-06 | Blank optional fields and empty ingredient/step rows are dropped on save instead of causing errors                | Should   | ✅     |
| F-07 | The main page shows recipes as cards                                                                              | Must     | ✅     |
| F-08 | Users can search recipes by name                                                                                  | Must     | ✅     |
| F-09 | Users can filter recipes by category                                                                              | Should   | 🚧     |
| F-10 | Users can filter recipes by ingredient                                                                            | Could    | 🗓     |
| F-11 | The recipe page adjusts ingredient amounts to a chosen number of servings                                         | Should   | ✅     |
| F-12 | The recipe page has edit and delete actions (owner only)                                                          | Must     | ✅     |
| F-13 | A header provides navigation on every page                                                                        | Must     | ✅     |
| F-14 | The owner can log in; Google OAuth is supported                                                                   | Must     | 🗓     |
| F-15 | Visitors can use the demo editor with the same behavior as the owner, but nothing is saved                        | Must     | ✅     |
| F-16 | The owner can import a recipe from a .docx file                                                                   | Could    | 🚧     |
| F-17 | The owner can import a recipe from a URL                                                                          | Could    | 🚧     |

## Non-functional requirements

| ID   | Requirement                                                                                             | Priority | Status |
| ---- | ------------------------------------------------------------------------------------------------------- | -------- | ------ |
| N-01 | Only authenticated owners can write to the database; this is enforced on the server, not just in the UI | Must     | 🗓     |
| N-02 | Uploads are limited by file type and size and are re-encoded server-side                                | Must     |        |
| N-03 | A recipe has a maximum number of step images; demo mode has stricter limits                             | Should   | 🗓     |
| N-04 | All pages are usable on a 360px-wide viewport                                                           | Should   | ✅     |
| N-05 | Saving shows a pending state, and success or failure is shown in a toast                                | Should   | ✅     |
| N-06 | Validation errors are shown next to the field that caused them                                          | Should   | 🚧     |
| N-07 | Deleting a recipe removes its steps, ingredients links, categories links and image files                | Must     | ✅     |
| N-08 | Secrets live in environment variables and are never committed                                           | Must     | ✅     |

## Non-goals

- Social features (comments, ratings)
- Offline mode

## Known limitations

- Images are stored on the app server's disk, so storage is limited by the host
- Recipe import accuracy depends on the source document's formatting
- Only users in added to a allowed users list can login
- Shared added recipes between authenticated users
