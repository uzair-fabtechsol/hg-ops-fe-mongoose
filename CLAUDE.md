# Commands

- Dev server: `npm run dev`
- Typecheck: `npx tsc -b`
- Lint: `npm run lint` (one file: `npx eslint <path>`)
- Format check: `npm run format:check`
- Full build (typecheck + bundle): `npm run build`
- There is no test runner. Verify with typecheck and lint, then check the screen in the browser.

# Architecture

- `src/lib` holds configuration only. `src/providers` holds anything needed globally. Configure a dependency in `lib`, then import it in `providers` and wrap it in a provider.
- `src/pages`: the file name and the component name must match (`SignInPage.tsx` exports `SignInPage`).
- `src/features/<area>` holds only UI components, flat at the first level. Put types in `src/types` (API types are the exception, see API Integration), constants and zod schemas in `src/constants`, and sample data in `src/dummy-data`.
- Never import a component from one `src/features` folder into another. If two areas need it, move it to `src/components/common` and import it from there.

# API Integration

The app uses TanStack Query and Axios. `src/lib/axios.ts` holds the Axios client (`axiosClient`), `src/lib/queryClient.ts` holds the cache settings, and `src/providers/QueryProvider.tsx` wraps the app.

## Folders

- `docs/api-integration-guides`: describes the APIs we have, such as endpoints, request bodies, responses and errors. Read the guide before integrating an API.
- `src/response-types`: the TypeScript types the frontend uses for the APIs. It holds API types only.
- `src/types`: all other types the frontend needs.
- `src/services`: the functions that actually call the APIs, using `axiosClient`.
- `src/hooks`: hooks with the TanStack Query code. They call the functions from `src/services`.

## Flow

- Component → hook → service → `axiosClient`. The app code uses the hooks. It never calls a service or Axios directly.
- `src/lib/axios.ts` refreshes the tokens on a `401` and sends the request again once. Never call `rotateToken` or `useRotateToken` for this: a refresh token works only once. A new auth endpoint that must not trigger the refresh goes in `NO_REFRESH_URLS`. A `401 This account is inactive` ends the session at once, without a refresh.
- Each backend router has its own service file and hook file, for example `authService.ts` and `useAuthHook.ts`.
- There is one service function and one hook per API. A hook file keeps all its query and mutation keys in one exported object, for example `AUTH_KEYS`.
- Every mutation hook writes its own `onSuccess` and `onError` blocks inside the hook. `onSuccess: (response) => { handleApiSuccess(response); }` calls `handleApiSuccess` from `src/utils/apiSuccess.ts`, which shows the success toast, so a service returns the whole response body (`{ status, message, data }`). `onError: (error) => { handleApiError(error); }` calls `handleApiError` from `src/utils/apiError.ts`, which shows the error toast. Never log a whole Axios error, because it holds the request body.

## Protected routes

- In `src/App.tsx`, each role's routes sit inside `ProtectedRoute` with `allowedRoles`. A new page goes inside its role's group. Layouts hold no access checks.
- `ProtectedRoute` asks the server who is signed in (`useGetMe`). The user saved in local storage is never used to decide access.
- The sign-in page sits inside `GuestRoute`, which sends a signed-in user home. So a sign-out button calls `useLogout`; a link to `/auth/signin` does not sign out.

## Query errors and success

- Query errors are handled in one place: the `QueryCache` `onError` in `src/lib/queryClient.ts` calls `handleApiError`. A query hook adds no error handling of its own. TanStack Query v5 has no `onError` or `onSuccess` on `useQuery`.
- A query needs success logic only sometimes. Then add a `useEffect` on `data` in that query hook. Loading data shows no success toast.

## Read-only folders

- The backend agent creates and updates `docs/api-integration-guides` and `src/response-types`. The user copies them from the backend into this project.
- The frontend agent must never change, create, rename or delete anything in these two folders. This includes changes by formatters such as `npm run format`.
- If anything in them conflicts (a guide with a type, either one with the live API, or with what the frontend needs), do not work around it. Tell the user, who will get it corrected.

# UI Rules

- Build with shadcn components from `src/components/ui` first. If several shadcn components can make the UI, combine them. Use plain JSX + Tailwind only when shadcn cannot do it.
- Build the structure first, then style it.
- To change how a reusable component looks (tabs, buttons, inputs), edit its base file: the shadcn file, our component in `src/components/common`, or the theme variables in `src/styles/index.css`. Never patch one usage.
- An `AppButton` inside `ItemsList` uses the default size.
- In JSX, use `condition && <Element />` (or an early return) when only one case renders something. Use a ternary only when both cases render different UI.
- A rule that replaces an older way has three lines: **Deprecated** (the old way), **New** (what to use instead) and **Update without asking** (when to replace the old way yourself).

## Types and constants

- **Deprecated:** a type or a constant declared in a component file, including its props type.
- **New:** types are in `src/types` (API types are in `src/response-types`), and constants and zod schemas are in `src/constants`. No component file declares its own. Functions, such as helpers, stay with the component. The shadcn files in `src/components/ui` are not changed.
- **Update without asking:** when a task has you work on a component that declares a type or a constant, move it immediately. This covers only the components the task touches.

## Table button size

- **Deprecated:** a button inside a table in the default size.
- **New:** every `AppButton` inside a table uses `size="sm"`. An icon-only button uses `icon-sm`, its square form. `AppDropDownMenu` and the pagination buttons of `AppTable` already follow this.
- **Update without asking:** when a task has you work on a file with a table whose buttons use the default size, change them. This covers only the files the task touches.

## Buttons

- **Deprecated:** the shadcn `Button`, used directly.
- **New:** `AppButton` from `src/components/common`. It renders the shadcn `Button` and takes the same props. Never import `Button` from `@/components/ui/button` anywhere else. Only `AppButton` and the shadcn files in `src/components/ui` use it.
- **Update without asking:** when a task has you work on a component that uses the shadcn `Button`, replace it immediately, keeping its props and behaviour. This covers only the components the task touches.

## Icons

- **Deprecated:** a lucide icon rendered directly, such as `<Users />`.
- **New:** `AppIcon` from `src/components/common`: `<AppIcon icon={Users} />`. Passing the icon itself as a prop, such as `icon={Users}`, stays as it is: the component that renders it uses `AppIcon`. The shadcn files in `src/components/ui` are not changed.
- **Update without asking:** when a task has you work on a component that renders a lucide icon directly, replace it immediately. This covers only the components the task touches.
- An icon is in the light primary colour (`text-primary-light`) by default. Pass `inheritColor` where it must take the colour around it: inside a button, a menu option, an alert or a dialog header. A colour in `className` replaces the default.

## Table actions

- **Deprecated:** buttons placed in a table's actions column, even a single one.
- **New:** `AppDropDownMenu` from `src/components/common`: one button per row that opens the options.
- **Update without asking:** when a task has you work on a file with a table whose actions column renders any button, move those actions into `AppDropDownMenu` immediately, keeping what each one does. This covers only the files the task touches.
- Pass the options as `items`: `label`, `onSelect`, and optionally `icon` and `variant: "destructive"`. Pass `isLoading` while a chosen action runs.
- A dialog that an option opens sits beside the menu, never inside it. See `src/features/admin/OperativeActionsMenu.tsx`.

## Dialogs

- **Deprecated:** the shadcn dialog used directly, any other dialog component, and dialog markup of your own.
- **New:** `AppDialog` from `src/components/common`. A question with one confirm action is `ConfirmDialog`, which is built on it. Never import `@/components/ui/dialog` anywhere else, and add no other dialog component.
- **Update without asking:** when a task has you work on a component with a deprecated dialog, replace it, keeping its content and actions, and follow the dialog rules below. This covers only the components the task touches.
- `AppDialog` has three parts. The header (icon, title, description, X) and the `footer` stay in place. The `children` are the content, which scrolls once the dialog reaches 80% of the screen height. The content already spaces its children, so it needs no wrapper.
- `description` is one short line. Longer text goes in the content, as `<p className="text-muted-foreground">`. In `ConfirmDialog` it goes in `message`.
- `footer` holds only the buttons that do something. No dialog has a Cancel or Close button: the X, a click outside and Escape close it, through `onClose`.
- `isLocked` stops all closing and hides the X. Use it only where something would be lost, such as a running create or sign-in details shown once. A locked dialog needs its own way out in the footer.
- `variant` changes colours and the default icon, never behaviour. The caller picks each footer button's style: `destructive` in a `danger` dialog, otherwise the primary button. `ConfirmDialog` does this itself.

| `variant` | Use for                                  | Default icon          |
| --------- | ---------------------------------------- | --------------------- |
| `default` | Add and edit forms                       | None, pass `icon`     |
| `info`    | Details and notices                      | `Info`                |
| `success` | Completed actions, such as a new PIN     | `CircleCheck`         |
| `warning` | Proceed with care                        | `TriangleAlert`       |
| `danger`  | Actions such as delete or make inactive  | `OctagonAlert`        |

- Other props: `size` (`md` by default, `lg`, `xl`), `onSubmit` (makes the content and footer one form, so a `type="submit"` button in the footer sends it; do not add your own `<form>`), and `isLoading` (only a loader until the content is ready).
- Colours and icons per variant live in `APP_DIALOG_VARIANTS` in `src/constants/ui.ts`.
- A dialog that shows one record returns `null` while there is none, then passes `open`. See `src/features/accounts/MarkPaidDialog.tsx`.

## Alerts

- **Deprecated:** the shadcn `Alert` used directly, any other alert component, and alert markup of your own.
- **New:** every alert shown inside a page or dialog is `AppAlert` from `src/components/common`. It shows an icon, with a `title` and an optional `description` beside it. Never import `@/components/ui/alert` anywhere else, and add no other alert component. Toasts are not alerts.
- **Update without asking:** when a task has you work on a component with a deprecated alert, replace it, keeping its content. This covers only the components the task touches.
- If an alert needs something `AppAlert` cannot do, add it to `AppAlert`.
- `variant` changes colours and the default icon. Pass `icon` to replace the icon. Colours and icons per variant live in `APP_ALERT_VARIANTS` in `src/constants/ui.ts`.

| `variant` | Use for                             | Default icon    |
| --------- | ----------------------------------- | --------------- |
| `default` | General notices, in the app colour  | `Info`          |
| `info`    | Details and explanations            | `Info`          |
| `success` | Completed actions and passed checks | `CircleCheck`   |
| `warning` | Proceed with care                   | `TriangleAlert` |
| `danger`  | Errors and blocked actions          | `OctagonAlert`  |

## Forms

- **Deprecated:** a form that builds its fields from shadcn components itself, or breaks any of the form rules below.
- **New:** a form is built from our form field components, react-hook-form and `zodResolver`, with the schema in `src/constants`. Copy `src/features/admin/UserDialog.tsx`.
- **Update without asking:** when a task has you work on a deprecated form, update it to the new way, keeping its behaviour the same. This covers only the forms the task touches.
- Report such an update loudly: put it at the top of your reply, starting with `⚠️ FORM UPDATED`, and name the form, what broke the rules and what you changed.
- Each kind of field has its own component in `src/components/common`, named `Form<Kind>Field`, built from shadcn components: `FormInputField`, `FormSelectField`, `FormSearchSelect` (a long list the server searches and pages).
- If a form needs a kind of field that has no component yet, create the component first. A form never builds a field from `Field`, `Input`, `Select` or other shadcn field components itself.
- A field component takes `control`, `name`, `label` and `error`, and connects to the form with `Controller`.

# Code Conventions

- Write all code comments in English.
- Folder names use kebab-case (`dummy-data`, `scaf-op`, `not-found`).
- File names use camelCase (`visitClock.ts`, `authService.ts`, `useAuthHook.ts`). The only exception is a file for a function component, which uses PascalCase (`SignInPage.tsx`). Names fixed by a tool or a common convention stay as they are (`package-lock.json`, `eslint.config.js`, `tsconfig.app.json`, `README.md`, `CLAUDE.md`). The shadcn files in `src/components/ui` also keep the names the shadcn CLI gives them.
- Every component outside `src/components/ui` has these comments, in this order, even when a section is empty: `// CMP` above the component, then inside it `// VARS`, `// FUNCTIONS`, and `// JSX` right before the return.
- Use these keyword comments exactly as written:
  - `// TODO`: work still to do.
  - `// FIXME`: something broken.
  - `// NOTE`: an important explanation.
  - `// IMPORTS`: above a group of imports.
  - `// FUNCTION`: above a single function.
  - `// HELPER FUNCTIONS`: helpers outside the component.
  - `// CONSTANTS` and `// TYPES`: above constants and types.
  - `// DIVIDER`: splits a file or block into parts.

# Gotchas

- Many existing files write `// CMP CMP CMP` and `// JSX JSX JSX`. Do not copy that. Write `// CMP` and `// JSX` in new code.
- API integration is in progress. A screen whose API is not integrated yet reads from `src/dummy-data`, and its submit handlers only show a toast with a `// TODO` for the API call. Keep that pattern for any screen that has no API in `docs/api-integration-guides`.
- `initial-project-files/` is gitignored. It holds the design HTML screens (`screens/`), the role specs (`roles/`) and the planning PDFs. Check the matching screen there before building or changing a UI.
