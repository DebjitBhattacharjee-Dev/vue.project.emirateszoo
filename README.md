# EPZR One — Emirates Park Zoo & Resort Group Unified Portal

> **One Park. One Team. One Platform.**

A [Frappe](https://frappe.io) custom app that delivers the **EPZR One** unified digital experience layer above ERPNext. Employees access a role-based Vue 3 SPA at `/epzr-one` on any ERPNext server, authenticated via the native Frappe session.

---

## Install on ERPNext Server

```bash
# SSH into your bench server and activate the bench environment
cd /home/frappe/frappe-bench

# Pull the app (replace with your actual GitHub URL)
bench get-app https://github.com/DebjitBhattacharjee-Dev/vue.project.emirateszoo

# Install on your site
bench --site yoursite.com install-app epzr_one

# Restart bench services
bench restart
```

After install, open:
```
https://yoursite.com/epzr-one
```

Unauthenticated users are redirected to `/login`. After login with ERPNext credentials, they land back at `/epzr-one` in their role-appropriate portal view.

---

## Role → Portal Persona Mapping

| ERPNext Role | Portal View |
|---|---|
| System Manager / CEO | Group CEO Executive Dashboard |
| HR Manager / Operations Manager | Manager Hub (Unified Approvals) |
| CRM Agent / Sales | CRM & Guest Happiness |
| Veterinarian | ZVC Veterinary Centre |
| Butterfly Keeper | World Butterfly Park Operations |
| Employee (all others) | My EPZR (Self-Service HR) |

---

## Local Development

```bash
# Clone the repo
git clone https://github.com/DebjitBhattacharjee-Dev/vue.project.emirateszoo
cd epzr_one

# Install Node dependencies
npm install

# Start local dev server (uses mock data, no Frappe needed)
npm run dev
# → http://localhost:5173
```

When running locally, `window.__EPZR_CONFIG__.is_frappe` is `false` and the app uses `localStorage` mock data. Switch persona from the top dropdown to preview all role views.

---

## Building for Deployment

After editing Vue source files, rebuild before pushing to git:

```bash
npm run build
# Outputs to → epzr_one/public/epzr-one/
```

Commit the built files:
```bash
git add epzr_one/public/epzr-one/
git commit -m "rebuild: update Vue bundle"
git push
```

Then on the server:
```bash
bench get-app --branch main https://github.com/DebjitBhattacharjee-Dev/vue.project.emirateszoo
bench --site yoursite.com install-app epzr_one  # or update if already installed
bench clear-cache
bench restart
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3 + Vite |
| Styling | Vanilla CSS (EPZR Design System) |
| Icons | Lucide Vue |
| Backend | Frappe / ERPNext (v14 or v15) |
| Auth | Frappe native session + CSRF |
| API | ERPNext REST `/api/resource/*` |

---

## App Structure

```
epzr_one/                     ← git repo root
├── src/                      ← Vue 3 source
│   ├── App.vue               ← Main layout (sidebar, persona switcher)
│   ├── main.js               ← App entry point
│   ├── style.css             ← EPZR design system tokens
│   ├── components/           ← Role-based view components
│   │   ├── MyEpzr.vue        ← Employee self-service
│   │   ├── ManagerHub.vue    ← Unified approvals inbox
│   │   ├── CrmHappiness.vue  ← CRM leads & pipeline
│   │   ├── ZvcClinic.vue     ← Veterinary centre
│   │   ├── ButterflyPark.vue ← Environment checklists
│   │   └── ExecutiveDashboard.vue ← CEO analytics
│   └── services/
│       └── erpnext.js        ← Frappe API + mock data layer
├── epzr_one/                 ← Python Frappe app package
│   ├── hooks.py              ← URL routes, app metadata
│   ├── www/
│   │   ├── epzr-one.html     ← SPA shell (Jinja2, injects session)
│   │   └── epzr-one.py       ← Auth gate (redirects Guest to /login)
│   └── public/
│       └── epzr-one/         ← Built Vue bundle (committed to git)
├── setup.py                  ← pip/bench install entry point
├── vite.config.js            ← Build config (outputs to public/epzr-one/)
└── README.md
```

---

## Support

Emirates Park Zoo & Resort Group — IT & Digital Transformation Division  
`it@emiratesparkzoo.com`

