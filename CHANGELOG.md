# Update history

## Version 2.0 - 3 December 2026

**Why:** Neither app could be built, and the website was not connected to the API.

**Repository**
- Joined `tutorbd-frontend` and `tutorbd-backend` into one repository, keeping every commit.
- Removed editor and build files. Added one README, screenshots and setup examples.

**Backend**
- Fixed the build error and moved all secrets to settings. The app will not start without a strong login secret.
- The login token is kept in a cookie that page scripts cannot read.
- Password hashes and private contact details are no longer sent out.
- Suspended users lose access at once.
- Only approved posts are listed. A tutor can apply once per post.
- Hiring a tutor closes the post and rejects the other applications.
- Staff can no longer delete students or tutors by mistake, or remove themselves.
- Added reports, saved settings, demo data and 12 tests.
- Removed unused packages and updated the others. `npm audit` finds 0 problems.

**Frontend**
- Fixed the build errors.
- Every page uses real data. All made-up fallback data is gone.
- Login, logout, profile editing, hiring, reporting and settings work.
- Each role is kept in its own area.
- Removed buttons and links that did nothing, and the unfinished live notifications.

## Version 1.0 - September 2026

The original frontend and backend, in two repositories.
