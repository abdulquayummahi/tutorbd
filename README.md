# TutorBD

A website that connects students with tutors in Bangladesh.

Built with **Next.js**, **NestJS** and **PostgreSQL**.

> **First made in September 2026. Updated in December 2026.**
> See the [update history](CHANGELOG.md).

## Who uses it

| User | What they can do |
| --- | --- |
| **Student** | Post a tuition, see who applied, hire a tutor |
| **Tutor** | Find tuitions, apply, see hired jobs and earnings |
| **Moderator** | Approve posts, verify tutors, handle reports |
| **Admin** | Manage staff, users and settings |

## How it works

```mermaid
flowchart LR
    A[Student posts] --> B[Moderator approves]
    B --> C[Tutor applies]
    C --> D[Student hires]
    D --> E[They see each other's<br/>contact details]
```

## Team

| Name | GitHub |
| --- | --- |
| Abdul Quayum Mahi | [@abdulquayummahi](https://github.com/abdulquayummahi) |
| MD Abdul Ahad | [@A-Ahad395](https://github.com/A-Ahad395) |
| Kamrul Hasan | [@kamrulhasan702](https://github.com/kamrulhasan702) |
| Naznin Akter Roshmny | [@roshninaznin](https://github.com/roshninaznin) |

The first group version of the backend, from June 2026, is in [A-Ahad395/TutorBD_Backend](https://github.com/A-Ahad395/TutorBD_Backend).

## Folders

| Folder | What is inside |
| --- | --- |
| [`frontend`](frontend) | The website (port 7000) |
| [`backend`](backend) | The API and database code (port 3001) |
| [`docs`](docs) | Screenshots |

## Set it up

You need [Node.js 24](https://nodejs.org/) and [PostgreSQL](https://www.postgresql.org/download/).

**1. Database:** create an empty PostgreSQL database named `tutorbd`.

**2. Backend:** copy `backend/.env.example` to `backend/.env`. Fill in `DB_PASSWORD` and `JWT_SECRET`. Then run:

```bash
cd backend
npm ci
npm run seed
npm run start:dev
```

**3. Frontend:** copy `frontend/.env.example` to `frontend/.env.local`. Open a second terminal and run:

```bash
cd frontend
npm ci
npm run dev
```

**4.** Open <http://localhost:7000>.

Have an older TutorBD database? Back it up, then use a new empty one. The tables have changed.

## Demo logins

`npm run seed` adds these. All people and posts are made up.

| User | Email | Password |
| --- | --- | --- |
| Student | `student@example.com` | `Demo@1234` |
| Tutor | `tutor@example.com` | `Demo@1234` |
| Moderator | `moderator@example.com` | `Demo@1234` |
| Admin | `admin@example.com` | `Demo@1234` |

Use them on your own computer only, never on a live site.

## Run the tests

Create an empty database named `tutorbd_test`. Set `DB_NAME=tutorbd_test` in `backend/.env`, then run this in `backend`:

```bash
npm test
```

Change `DB_NAME` back afterwards.

## Before and after

| Problem before | Now |
| --- | --- |
| Neither app could be built | Both build without errors |
| The website showed made-up data | It shows real data from the database |
| Logging in did not keep you logged in | Login and logout work |
| Password hashes were sent to the browser | They stay on the server |
| The public list showed students' contact details | Contact details are shared only after hiring |
| A tutor could apply to the same post many times | The second application is refused |
| Many buttons did nothing | Every button works or was removed |

## Screenshots

### Home

![Home](docs/screenshots/01-home.png)

### Student: My posts

![My posts](docs/screenshots/04-my-posts.png)

### Student: Post a tuition

![Post a tuition](docs/screenshots/03-post-tuition.png)

### Tutor: Dashboard

![Tutor dashboard](docs/screenshots/09-tutor.png)

### Tutor: Job board

![Job board](docs/screenshots/05-job-board.png)

### Moderator: Dashboard

![Moderator dashboard](docs/screenshots/06-moderator.png)

### Moderator: Pending posts

![Pending posts](docs/screenshots/07-approvals.png)

### Moderator: Reports

![Reports](docs/screenshots/08-reports.png)

### Admin: Dashboard

![Admin dashboard](docs/screenshots/10-admin.png)

### Admin: Users

![Users](docs/screenshots/11-users.png)

### Login error

![Login error](docs/screenshots/02-login-error.png)

### On a phone

![Job board on a phone](docs/screenshots/12-phone.png)

## Ideas for later

- Password reset by email
- Limit on repeated login attempts
- Live notifications
- Document upload for tutor verification
- Database migrations for a live site
