# TaxFlow Pro: demo sign-in credentials

Concept Demonstration: Sample Data Only. Every person below is fictional. These accounts exist only for testing the demo.

Sign-in is switched on with `VITE_REQUIRE_LOGIN=true` (when the setting isn't set, it is on in `npm run dev` and off in builds). With it off, the app opens straight to the role switcher with no login, as the Team 4 spec requires for the QA link.

Each person has their own password. The code stores only SHA-256 hashes of the passwords, and this file is the only place they appear in plain text. If you push this file to a public repository, anyone can read these sample passwords.

## Firm team

Each team member sees only their own records in the firm views. The administrator account sees the whole firm and every view.

| Name | Role | Email | Password |
|---|---|---|---|
| Hannah Price | Managing partner, CPA | `hannah.price@harborline.example` | `Walnut&6984` |
| Omar Siddiqui | Partner, advisory | `omar.siddiqui@harborline.example` | `Thistle%8486` |
| Marcus Bell | Audit partner | `marcus.bell@harborline.example` | `Saffron&6044` |
| Laura Chen | Senior tax accountant | `laura.chen@harborline.example` | `Walnut!6321` |
| Ruth Adeyemi | Tax specialist | `ruth.adeyemi@harborline.example` | `Copper!6817` |
| Diego Morales | Senior bookkeeper | `diego.morales@harborline.example` | `Thistle!9710` |
| Kevin Tran | Bookkeeper | `kevin.tran@harborline.example` | `Pebble@5324` |
| Anya Kowalski | Payroll specialist | `anya.kowalski@harborline.example` | `Birch%9265` |
| Practice Administrator | Firm administrator | `admin@harborline.example` | `Hickory%9326` |

## Clients

Clients open the Client Portal and Document Vault for their own file only. Prospects still in the Lead stage have no portal account yet; they become clients once the engagement letter goes out. Appointment Booking and the public website need no account.

| Name | Account | Email | Password |
|---|---|---|---|
| Rosa Lambert | CL-1001 · In Progress | `rosa.lambert@example.com` | `Pebble&3427` |
| Derek Hughes | Blue Agave Taqueria LLC · CL-1002 · Onboarding | `derek.hughes@example.com` | `Willow#4944` |
| Aisha Brooks | CL-1003 · Docs Collected | `aisha.brooks@example.com` | `Bramble#7671` |
| Ryan Torres | Cedar & Stone Builders · CL-1004 · Proposal Sent | `ryan.torres@example.com` | `Amber@7122` |
| Leah Abbott | CL-1005 · Docs Collected | `leah.abbott@example.com` | `Linden#3618` |
| Alana Carter | CL-1006 · Onboarding | `alana.carter@example.com` | `Larch%6237` |
| Lucia Nguyen | Brightpath Dental PLLC · CL-1007 · In Progress | `lucia.nguyen@example.com` | `Clover!3202` |
| Luis Ortiz | CL-1008 · Filed | `luis.ortiz@example.com` | `Fennel@2393` |
| Ryan Mendez | Loop & Thread Co. · CL-1009 · In Progress | `ryan.mendez@example.com` | `Hickory%1469` |
| Alana Hale | CL-1010 · Onboarding | `alana.hale@example.com` | `Fennel$8932` |
| Tyler Torres | CL-1011 · In Progress | `tyler.torres@example.com` | `Sienna!2261` |
| Chloe Walsh | CL-1013 · In Progress | `chloe.walsh@example.com` | `Willow#1602` |
| Sofia Walsh | Northline Electric · CL-1014 · In Progress | `sofia.walsh@example.com` | `Walnut#3995` |
| Isaac Lin | CL-1015 · Docs Collected | `isaac.lin@example.com` | `Hickory&8055` |
| Alana Nguyen | CL-1016 · Onboarding | `alana.nguyen@example.com` | `Quartz@6305` |
| Chloe Okafor | Hill Country Pediatrics · CL-1017 · In Progress | `chloe.okafor@example.com` | `Cedar@2873` |
| Hannah Cole | CL-1018 · Docs Collected | `hannah.cole@example.com` | `Russet&1228` |
| Omar Ibrahim | CL-1020 · Filed | `omar.ibrahim@example.com` | `Bramble&6807` |
| Caleb Sullivan | CL-1021 · Onboarding | `caleb.sullivan@example.com` | `Russet%2805` |
| Priya Lambert | Mesa Rentals LLC · CL-1022 · In Progress | `priya.lambert@example.com` | `Tamarind%3153` |
| Rosa Ortiz | CL-1023 · Onboarding | `rosa.ortiz@example.com` | `Harbor#7635` |
| Caleb Torres | Open Shelf Books · CL-1024 · Filed | `caleb.torres@example.com` | `Amber#1883` |
| Tyler Foster | CL-1026 · Proposal Sent | `tyler.foster@example.com` | `Tamarind!5077` |
| Paul Dunn | Greenway Landscaping · CL-1027 · Onboarding | `paul.dunn@example.com` | `Linden$9016` |
| Kevin Sullivan | CL-1028 · Filed | `kevin.sullivan@example.com` | `Ember#6978` |
| Alana Morales | Lantern Community Arts · CL-1029 · Onboarding | `alana.morales@example.com` | `Cedar$4726` |
| Zoe Quinn | CL-1030 · In Progress | `zoe.quinn@example.com` | `Amber$4324` |
| Hannah Ibrahim | CL-1031 · Onboarding | `hannah.ibrahim@example.com` | `Aspen#2908` |
| Hannah Abbott | Southside Food Pantry · CL-1032 · Docs Collected | `hannah.abbott@example.com` | `Rowan!5922` |
| Tessa Lambert | CL-1033 · Proposal Sent | `tessa.lambert@example.com` | `Rowan&5614` |
| Imani Reyes | Copperleaf Bakery · CL-1034 · Filed | `imani.reyes@example.com` | `Willow$6194` |
| Isaac Hale | CL-1035 · Onboarding | `isaac.hale@example.com` | `Thistle$1550` |
| Chloe Rahman | CL-1036 · Proposal Sent | `chloe.rahman@example.com` | `Rowan$2136` |
| Elif Pierce | Atlas Fitness Studio · CL-1037 · Onboarding | `elif.pierce@example.com` | `Hickory!2587` |
| Victor Mendez | Juniper Physical Therapy · CL-1039 · Filed | `victor.mendez@example.com` | `Willow$2165` |
| Marcus Carter | CL-1041 · Docs Collected | `marcus.carter@example.com` | `Clover!1945` |
| Luis Okafor | Two Rivers Plumbing · CL-1042 · Filed | `luis.okafor@example.com` | `Willow!5506` |
