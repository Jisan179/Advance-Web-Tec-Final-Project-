# InspectFlow: Tester / Client Part

InspectFlow is a visual staging QA and bug reporting tool. This is the code for its Tester / Client role.

## Features

- Report a bug from a website with a screenshot (`apps/widget`, `apps/staging`)
- View your own tickets, comment, and verify or reopen a fix
- Approve a build or request changes
- Run test runs
- Receive notifications

## What is included

- `apps/api` is complete, because sign-in, the database and permission checks are shared by all roles.
- `apps/web` does not include these Lead / Developer pages: Routing rules, Site quality checks, QA analytics, Widget studio and Project settings.
- Use a Tester or Client account. Signing in as a Lead or Developer, or creating a new project, leads to a 404 on the missing pages.

## Running locally

Requirements: Node.js 22, pnpm 12, PostgreSQL 15 or newer. Run every command in PowerShell from the project root.

Stop anything already using ports 3000, 4000 or 5001.

### 1. Install dependencies

```powershell
pnpm install
```

### 2. Create the configuration files (first time only)

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

```powershell
Copy-Item apps/web/.env.example apps/web/.env.local
```

In `apps/api/.env`, set the JWT secrets and set `DATABASE_URL` to `postgresql://inspectflow@127.0.0.1:5433/inspectflow`.

### 3. Set up the database (first time only)

Port 5433 must be free. Change `17` in the paths below if you have another PostgreSQL version.

```powershell
& "C:\Program Files\PostgreSQL\17\bin\initdb.exe" -D .pgdata -U inspectflow -A trust -E UTF8
```

```powershell
powershell -File scripts/local-db.ps1 start
```

```powershell
& "C:\Program Files\PostgreSQL\17\bin\createdb.exe" -h 127.0.0.1 -p 5433 -U inspectflow inspectflow
```

```powershell
pnpm --filter @inspectflow/api migration:run
```

```powershell
pnpm --filter @inspectflow/api seed
```

### 4. Start the apps

```powershell
pnpm build:widget
```

Then run each of these in its own terminal:

```powershell
pnpm dev:api
```

```powershell
pnpm dev:web
```

```powershell
pnpm dev:staging
```

- Dashboard: http://localhost:3000
- Demo staging site: http://localhost:4000

### Demo accounts

Created by the seed command. They are fictional.

| Role | Email | Password |
| --- | --- | --- |
| Tester | `tester@inspectflow.demo` | `Demo@12345` |
| Client | `client@inspectflow.demo` | `Demo@12345` |

## Note

Do not commit `apps/api/.env`, `apps/web/.env.local` or `apps/api/uploads`. They are listed in `.gitignore`.
