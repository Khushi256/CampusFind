# CampusFind – A Lost & Found Portal for College

A full-stack web application where college students can report lost or found items, search and filter through listings, submit claims, and admins can manage the entire workflow.

## Tech Stack

| Layer     | Technology                                         |
|-----------|---------------------------------------------------|
| Backend   | Java 17, Spring Boot 3.2, Spring Web, Spring Data MongoDB, Spring Security, Lombok, Validation |
| Frontend  | React 18, Vite 5, Tailwind CSS 3, Axios, React Router 6 |
| Database  | MongoDB                                           |
| Auth      | JWT-based with STUDENT and ADMIN roles, BCrypt password hashing |

## Project Structure

```
CampusFind/
├── backend/                     # Spring Boot REST API
│   ├── pom.xml
│   ├── uploads/                 # Uploaded item images (runtime)
│   └── src/main/
│       ├── java/com/campusfind/
│       │   ├── CampusFindApplication.java
│       │   ├── config/          # CORS, WebConfig, DataInitializer
│       │   ├── controller/      # Auth, Item, Claim, Admin controllers
│       │   ├── dto/             # Request/Response DTOs
│       │   ├── entity/          # MongoDB documents + enums
│       │   ├── exception/       # GlobalExceptionHandler + custom exceptions
│       │   ├── repository/      # Spring Data MongoDB repositories
│       │   ├── security/        # JWT filter, SecurityConfig, JwtUtil
│       │   └── service/         # Business logic services
│       └── resources/
│           └── application.yml
│
├── frontend/                    # React + Vite SPA
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── api/                 # Axios instance + API modules
│       ├── components/          # Navbar, ItemCard, Badge, forms, etc.
│       ├── context/             # AuthContext (JWT state)
│       ├── pages/               # Home, Login, Register, ItemDetails, etc.
│       ├── App.jsx              # Router
│       └── main.jsx             # Entry point
│
└── README.md
```

## Prerequisites

1. **Java 17+** – [Download](https://adoptium.net/)
2. **Maven 3.8+** – [Download](https://maven.apache.org/download.cgi)
3. **Node.js 18+** – [Download](https://nodejs.org/)
4. **MongoDB 6+** – [Download](https://www.mongodb.com/try/download/community) or install as a service on Windows

## Setup & Run Instructions

### 1. Database Setup

Make sure MongoDB is running locally on the default port (`mongodb://localhost:27017`).

- On Windows, MongoDB is usually installed as a **Windows Service** and starts automatically. If not, start it from Services (`mongod`), or run `mongod` manually from your MongoDB installation's `bin` folder.
- The app connects to the `campusfind` database. **Collections are created automatically** on first use — no schema or manual setup required.

If your MongoDB runs elsewhere, update the URI in `backend/src/main/resources/application.yml`:

```yaml
spring:
  data:
    mongodb:
      uri: mongodb://localhost:27017/campusfind
```

### 2. Backend Setup

```bash
cd backend
mvn clean package -DskipTests
```

Run the backend:

```bash
mvn spring-boot:run
```

(If you installed the Maven Daemon instead of plain Maven, use `mvnd spring-boot:run` — both work.)

The API server starts on `http://localhost:8080`.

A default admin account is automatically seeded on first run:
- **Email:** `admin@campus.edu`
- **Password:** `admin123`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server starts on `http://localhost:5173`.

> The Vite dev proxy is configured to forward `/api/*` and `/uploads/*` to `http://localhost:8080`, so both servers can run simultaneously.

### 4. Using the App

1. Open `http://localhost:5173` in your browser.
2. Register a new student account (or use the admin login above).
3. Report a lost or found item.
4. Browse, search, and filter items on the home page.
5. Click an item to view details and submit a claim.
6. Admins can approve/reject claims and update item statuses from the Admin Dashboard.

## API Endpoints

### Authentication (public)
| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| POST   | `/api/auth/register` | Register a new student  |
| POST   | `/api/auth/login`    | Login, returns JWT       |
| GET    | `/api/auth/me`       | Get current user info    |

### Items
| Method | Endpoint              | Auth  | Description                     |
|--------|-----------------------|-------|---------------------------------|
| GET    | `/api/items`          | No    | List all items                  |
| GET    | `/api/items/{id}`     | No    | Get item by ID                  |
| GET    | `/api/items/search`   | No    | Search/filter items             |
| GET    | `/api/items/my`       | Yes   | Get current user's items        |
| POST   | `/api/items`          | Yes   | Create item (multipart form)    |
| PUT    | `/api/items/{id}/handover` | Yes (reporter/admin) | Confirm the item was physically handed over |

### Claims
| Method | Endpoint              | Auth  | Description                     |
|--------|-----------------------|-------|---------------------------------|
| POST   | `/api/claims`         | Yes   | Submit a claim for an item      |
| GET    | `/api/claims/my`      | Yes   | Get current user's claims       |
| GET    | `/api/claims/item/{id}` | Yes | Get claims for a specific item  |

### Admin (ADMIN role only)
| Method | Endpoint                       | Description              |
|--------|-------------------------------|--------------------------|
| GET    | `/api/admin/claims`            | List all claims          |
| PUT    | `/api/admin/claims/{id}/approve` | Approve a claim         |
| PUT    | `/api/admin/claims/{id}/reject`  | Reject a claim          |
| PUT    | `/api/admin/items/{id}/status`   | Update item status      |

## Search & Filter

The `/api/items/search` endpoint accepts these optional query parameters:

| Parameter  | Type   | Values                                              |
|------------|--------|-----------------------------------------------------|
| `keyword`  | String | Matches title or description (case-insensitive)     |
| `type`     | Enum   | `LOST`, `FOUND`                                     |
| `category` | Enum   | `PHONE`, `WALLET`, `ID_CARD`, `KEYS`, `BAG`, `EARPHONES`, `BOOKS`, `OTHER` |
| `location` | String | Partial match on location (case-insensitive)        |
| `status`   | Enum   | `OPEN`, `CLAIMED`, `RESOLVED`                        |

## Key Design Decisions

- **MongoDB documents**: Entities are stored as documents in the `campusfind` database (`users`, `items`, `claims` collections). Since MongoDB has no joins, references are denormalized — items store the reporter's id and name, claims store snapshots of both the item and the claimant. Search/filter is implemented with Mongo `Criteria` queries (exact matches for enums, case-insensitive regex for keyword and location).
- **IDs**: Document IDs are MongoDB ObjectIds (serialized as strings). JWT subject stores the user's document id.
- **DTOs**: All request/response payloads use dedicated DTO classes for clean separation from documents.
- **Validation**: Bean Validation annotations (`@NotBlank`, `@Email`, `@Size`, etc.) on DTOs, with a `GlobalExceptionHandler` that returns structured error responses.
- **Security**: JWT in `Authorization: Bearer` header. Stateless sessions. Role-based access via `@PreAuthorize` and security config.
- **Passwords**: BCrypt-encoded, never stored in plain text.
- **Image Uploads**: Saved locally to `backend/uploads/` with UUID filenames. Served at `/uploads/**` via a static resource handler.
- **Claim Workflow (two kinds)**: Submissions are type-aware. On a **FOUND** item, a submission is an *ownership claim* — "this is my item" — with proof details only the owner would know. On a **LOST** item, the reporter is the owner, so a submission is a *found response* — the finder says where they found/saw the item and proposes a meetup place and time to return it (both fields mandatory, enforced server-side). A found response submitted without a meetup place/time is rejected with a clear 400. In both kinds, submitting flips the item to `CLAIMED`; admin approval marks it `RESOLVED`, auto-rejects competing submissions, and links `approvedClaimId`.
- **Handover Workflow**: Once a claim is approved, the item stores `approvedClaimId` and both parties can arrange the physical return. Contact emails are revealed only to the authorized side (the item reporter/admin sees the approved claimant's email on the item page; the claimant sees the reporter's email under My Reports → My Claims). The reporter or an admin then confirms the handover via `PUT /api/items/{id}/handover`, which stamps `handoverConfirmedAt` — the item page then shows "Item handed over". Contact emails are never exposed to anonymous or unrelated users.
- **Frontend**: Responsive Tailwind UI with blue primary color, rounded cards, soft shadows. Lost items show red badges, Found items show green badges. Empty states throughout.


## Demo Accounts & Seeded Data

On first startup (when the `items` collection is empty), the app seeds demo data so the portal can be demonstrated immediately:

| Account             | Password   | Role    |
|---------------------|------------|---------|
| riya@campus.edu     | demo123    | STUDENT |
| arjun@campus.edu    | demo123    | STUDENT |
| neha@campus.edu     | demo123    | STUDENT |
| admin@campus.edu    | admin123   | ADMIN   |

Seeded state: 8 items (4 OPEN, 3 CLAIMED, 1 RESOLVED) and 4 claims: 2 PENDING ownership claims on FOUND items (iPhone, wallet), 1 PENDING found response on a LOST item (the blue Nike backpack, with a proposed meetup at the gym reception), and 1 APPROVED claim demonstrating the completed lifecycle.

## Example Walkthroughs

### Scenario A — Someone found my item: how I claim it and get it back

Use **neha@campus.edu / demo123**. Seeded situation: Riya found a "Black iPhone 13 in a blue case" in the Cafeteria and reported it as FOUND.

1. **See the found item** — Log in as Neha. The Home page shows the phone with a green FOUND badge and status OPEN. Or search: type "iPhone" in the search bar.
2. **Open the item** — Click the card. The details page shows category, location ("Cafeteria, table near the juice counter"), date found, and the reporter's name (Riya Sharma).
3. **Submit your claim** — Click **Submit a Claim** and describe proof only the real owner knows, e.g. *"The lock screen wallpaper is a photo of my dog Bruno and the case has a small crack near the camera cutout."* Submit.
4. **Item goes to CLAIMED** — The item's status flips from OPEN to CLAIMED, signaling an admin review is in progress. The seeded demo already has this exact claim in PENDING state under My Reports → My Claims.
5. **Admin approves** — Log in as `admin@campus.edu / admin123`, open **Admin → Claims**, and click **Approve** on Neha's pending claim (or run it live during the demo). The claim becomes APPROVED, all other claims are auto-rejected, and the item becomes RESOLVED.
6. **Get the reporter's contact** — Back as Neha, open **My Reports → My Claims**: the approved claim shows *"Contact the reporter to arrange receiving your item: riya@campus.edu"*. Neha emails/meets Riya and verifies ownership with the proof details.
7. **Reporter confirms the handover** — Riya (or the admin) opens the item page, sees the blue Handover panel with Neha's email, meets her, and clicks **Mark Item as Handed Over**. The page now permanently shows "✓ Item handed over" with the timestamp — the lost item is back with its owner.

(Seeded shortcut: the "Car keys with a red Toyota keychain" item already shows this finished end state — RESOLVED with handover confirmed — log in as riya@campus.edu and open it.)

Equivalent API path: `POST /api/claims` → `PUT /api/admin/claims/{id}/approve` → `GET /api/claims/my` (shows reporter email) → `PUT /api/items/{id}/handover`.

### Scenario B — Someone lost their item, I found it: how I return it

Use **riya@campus.edu / demo123**. Seeded situation: Neha lost her "Student ID card" near the bus stop and reported it as LOST.

1. **Report the found item** — Log in as Riya (any student works). On the Home page click **Report Found Item**, fill title ("Student ID card — name printed on front"), category ID CARD, location where you found it, the date, and optionally a photo. Submit — it appears on Home with a green FOUND badge and OPEN status.
2. **Wait for the owner's claim** — The owner (Neha) finds the listing via search ("ID card" or category filter), opens it, and submits a claim with proof (details only the owner knows — name, department on the card).
3. **Watch your item flip to CLAIMED** — Riya checks **My Reports → My Items**: the ID card now shows a CLAIMED badge, meaning someone has submitted a claim and the admin is reviewing it.
4. **Admin approves the owner's claim** — As admin (`admin@campus.edu / admin123`), open **Admin → Claims** and **Approve** the owner's pending claim. Item becomes RESOLVED. (In the seeded data, "Brown leather wallet" and the iPhone are exactly here — CLAIMED with a PENDING claim, ready for a live approve/reject during your demo.)
5. **See who to return it to** — Riya opens the item page from My Reports: the Handover panel shows *"Claim approved. Contact the claimant to arrange the return: [owner's email]"*. Riya coordinates a campus meetup and verifies the proof description before handing over the card.
6. **Close the loop** — After physically returning the item, Riya clicks **Mark Item as Handed Over** on the same panel. The item page shows the completion timestamp, ending the lifecycle: FOUND → OPEN → CLAIMED → RESOLVED → handed over.

Equivalent API path: `POST /api/items` (multipart, type=FOUND) → owner `POST /api/claims` → `PUT /api/admin/claims/{id}/approve` → reporter `GET /api/items/{id}` (reveals claimant email) → `PUT /api/items/{id}/handover`.


### Scenario C — I lost my item, someone replies with a found response (LOST items)

Claims only exist on FOUND items (the owner proving an item is theirs). LOST items work the other way around: a finder answers the owner's listing.

1. **Owner reports the loss** — Log in as **arjun@campus.edu / demo123** (or neha@campus.edu). The seeded "Blue Nike backpack" LOST report is exactly this case.
2. **A finder answers the listing** — Any other student (e.g. riya@campus.edu) opens that LOST item and clicks **I Found This Item**. The form asks where they found/saw it plus a mandatory **meetup place** ("Gym reception desk") and **meetup time** ("Weekdays 4:00-5:00 PM"). Submitting without those fields is rejected with a validation message. The seeded demo already has this found response in PENDING state.
3. **Item flips to CLAIMED** — The owner sees the badge change under My Reports → My Items, signaling a response awaits admin review.
4. **Admin approves the response** — As `admin@campus.edu / admin123`, open Admin → Claims; the finder response shows "Finder:" instead of "Claimed by:", the found details, and the proposed meetup. Click **Approve** — the item becomes RESOLVED and competing responses are auto-rejected.
5. **Owner gets the finder's contact** — The owner (or admin) opens the item page: the Handover panel shows the finder's email. The owner also sees the finder's proposed meetup place/time on their My Claims-style response cards where applicable.
6. **They meet, and the owner confirms receipt** — After the finder hands the backpack back at the meetup, the owner clicks **Mark Item as Handed Over** on the item page. It stamps the confirmation timestamp — the lost item is back with its owner.

Equivalent API path: owner `POST /api/items` (type=LOST) → finder `POST /api/claims` (itemId of the LOST item + meetupLocation + meetupTime; kind is set to FOUND_RESPONSE automatically) → `PUT /api/admin/claims/{id}/approve` → owner `GET /api/items/{id}` (reveals finder email) → owner `PUT /api/items/{id}/handover`.


### Scenario D — Someone responded to MY lost item: how I get it back (demo script)

Seeded setup: Arjun lost his **blue Nike backpack**; Riya has submitted a found response on it (PENDING). The same shape is live right now on the **Student ID card** (Neha's lost listing with a pending found response).

1. **See that someone found your item** — Log in as `arjun@campus.edu / demo123` (the item's owner/reporter). Under **My Reports → My Items**, the backpack card shows a **CLAIMED** badge instead of OPEN — that badge means "someone has responded; verification in progress."
2. **(Admin approves the response)** — Log in as `admin@campus.edu / admin123` → **Admin → Claims**. The entry shows **Finder:** Riya Sharma, her found details, and the proposed meetup ("Gym reception desk — Weekdays 4:00-5:00 PM"). Click **Approve**. The response turns APPROVED, the backpack turns RESOLVED, and any competing responses are auto-rejected.
3. **(Owner's own approval)** — Back as Arjun, open the backpack's item page. The blue **Handover** panel has appeared and shows the finder's email (`riya@campus.edu`). This panel is the owner's approval step in the demo: the owner contacts the finder, verifies the details (the stitched-repair strap, lab records inside), and meets at the proposed place/time.
4. **Close it yourself, live** — On the same panel click **Mark Item as Handed Over**. The page stamps "✓ Item handed over" with the timestamp — the owner has received his item back. End state shown to the viewer: LOST → CLAIMED → RESOLVED → handed over.

Say it like this during the showcase: *"The admin approves that the finder is genuine; the owner approves the actual return by confirming the handover — two-step verification, then the item is back with its owner."*

### Scenario E — Someone found MY lost item and I claimed it: how the finder returns it (demo script)

This is the mirror direction: the other student reported the item as FOUND, and you (the owner) submit an ownership claim on their listing.

1. **Owner claims the found listing** — Log in as `neha@campus.edu / demo123` and open the found **"Black iPhone 13 in a blue case"** (or the **brown leather wallet**, both seeded as FOUND/CLAIMED). Click **Submit a Claim — This Is My Item** and enter ownership proof: *"The lock screen wallpaper is a photo of my dog Bruno and the case has a crack near the camera cutout."* The iPhone badge flips to CLAIMED.
2. **(Admin approves the owner's claim)** — As `admin@campus.edu / admin123`, open **Admin → Claims**, find Neha's pending OWNERSHIP claim, click **Approve**. The claim becomes APPROVED and the item becomes RESOLVED — the portal has verified Neha is the real owner.
3. **Finder sees who to return it to** — Log in as `riya@campus.edu / demo123` (the finder who reported the item). Open the iPhone from **My Reports → My Items**: the Handover panel shows *"Contact the claimant to arrange the return: neha@campus.edu"*. The finder reaches out, and at the meetup checks the proof details (the dog wallpaper) before handing the phone over.
4. **(Finder's own approval of the return)** — Still as Riya, on that same panel click **Mark Item as Handed Over** — the finder's confirmation that the item has been returned to its verified owner, timestamped on the item page.

One-line framing for faculty: *"In both directions, the admin's approve/reject is the identity-verification step, and the item's reporter performs the final handover confirmation — the system enforces who may click which button (owner-side on lost items, finder-side on found items, admin anywhere)."*

### Quick reference — who can act on what

| Situation | Admin approves the claim/response | Reporter's confirmation action |
|---|---|---|
| I lost it, finder responded (Scenario D) | Yes — validates the finder | Owner clicks "Mark Item as Handed Over" after receiving it |
| I lost it, someone else posted it as FOUND (Scenario E) | Yes — validates the owner's claim | Finder clicks "Mark Item as Handed Over" after returning it |
