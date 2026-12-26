# InspectFlow: Tester / Client অংশ

মূল InspectFlow থেকে কপি করা, Tester / Client অংশ চালানোর কোড।

## ফিচার

- ওয়েবসাইট থেকে স্ক্রিনশটসহ বাগ রিপোর্ট (`apps/widget`, `apps/staging`)
- নিজের টিকেট দেখা, কমেন্ট, ফিক্স যাচাই বা আবার খোলা
- বিল্ড অনুমোদন বা পরিবর্তন চাওয়া
- টেস্ট রান চালানো
- নোটিফিকেশন

## কী রাখা হয়েছে, কী বাদ

- `apps/api` পুরোটা আছে। লগইন, ডাটাবেস আর অনুমতি যাচাই সব রোলের জন্য একই কোড।
- `apps/web` থেকে শুধু Lead / Developer-এর এই পেজগুলো বাদ: Routing rules, Site quality checks, QA analytics, Widget studio, Project settings।
- Tester বা Client অ্যাকাউন্ট দিয়ে ব্যবহার করুন। Lead বা Developer দিয়ে ঢুকলে, বা নতুন প্রজেক্ট বানালে, বাদ দেওয়া পেজে 404 আসবে।

## চালানোর নিয়ম

লাগবে: Node.js 22, pnpm 12, PostgreSQL 15 বা নতুন। সব কমান্ড এই ফোল্ডারের ভেতর থেকে PowerShell-এ চালাতে হবে।

আগের ফোল্ডারের সার্ভার 3000, 4000 বা 5001 পোর্টে চালু থাকলে আগে বন্ধ করুন।

### ১. Dependency

```powershell
pnpm install
```

### ২. ডাটাবেস (প্রথমবার)

পোর্ট 5433-এ অন্য ডাটাবেস চালু থাকলে আগে সেটা বন্ধ করুন, অথবা সেটাই ব্যবহার করে ৩ নম্বরে চলে যান।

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

### ৩. চালু করা

```powershell
pnpm build:widget
```

তারপর তিনটা আলাদা টার্মিনালে:

```powershell
pnpm dev:api
```

```powershell
pnpm dev:web
```

```powershell
pnpm dev:staging
```

- ড্যাশবোর্ড: http://localhost:3000
- ডেমো স্টেজিং সাইট: http://localhost:4000

### ডেমো অ্যাকাউন্ট

| রোল | ইমেইল | পাসওয়ার্ড |
| --- | --- | --- |
| Tester | `tester@inspectflow.demo` | `Demo@12345` |
| Client | `client@inspectflow.demo` | `Demo@12345` |

## GitHub-এ দেওয়ার আগে

`apps/api/.env`, `apps/web/.env.local` আর `apps/api/uploads` পুশ বা জমা দেবেন না। `.gitignore`-এ এগুলো বাদ দেওয়া আছে, তবে জিপ করে পাঠালে হাতে মুছে নিন।
