# TAKSH website versions

Every design made so far, one folder each. The live site in the root of this repository is not touched.

![All versions](all-versions.jpg)

| Folder | What it is |
| --- | --- |
| `01-stepwell` | Home page only |
| `02-gate` | Full site. Still shows the old dates, 29 to 31 January |
| `03-hall` | Full site |
| `04-red-cloth` | Full site |
| `05-steel` | Full site |
| `06-stone-pillars` | Full site |
| `07-glass` | Full site |
| `08-dark-concept` | Six concept pictures, no code. Do not use them on the site |
| `09-10-look-a-b` | Two home pages: open `/a.html` and `/b.html` |
| `11-seven-gateways` | Full site, the newest (not in the picture above) |

## Run one

```bash
cd versions/11-seven-gateways
npm install
npm run dev
```

Folders with an `admin.html` have an admin panel. Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` to use it.

Speakers and prizes still need to be confirmed before any version goes live.
