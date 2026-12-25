# Academy: one guided journey

**Problem.** The Academy is a menu of nine pages with no home. The lessons are out of order (Hardware comes after PID Tuning), "How a drone works" is not in the sequence, nothing remembers what a student has done, chapters open on plain text, and on a phone every lesson is laid out 450 px wide on a 375 px screen.

**Goal.** Same lessons, same words, one clear path. A student always knows where they are, what is done and what comes next.

## The path: ten steps in three stages

| Stage | Steps |
|---|---|
| Understand | 1 Intro to Drones · 2 How a Drone Works · 3 Drone Physics |
| Build | 4 Drone Hardware · 5 Parts Catalog · 6 Drone Configurator · 7 Wiring Lessons · 8 Wiring Builder |
| Fly | 9 FPV Piloting · 10 PID Tuning |

After the path: Programs (workshops with a coach) and Courses.

## Parts

- `src/config/academy.js`: the path as plain data (order, addresses, chapters, pictures). Menu, roadmap, lessons and step bar all read it. A test checks it against the real pages.
- `src/lib/academyProgress.js` + `src/store/useAcademyStore.js`: what is done and where to continue, kept in the browser. No account data.
- `/academy`: the roadmap. A flight path runs from step to step through 3D pictures. Open to everyone; the lessons keep the sign-in. Signing in lands here.
- `LessonDeck`: one bar instead of two, a 3D picture on every chapter opening, ticks for finished chapters, and a finish screen that leads to the next step.
- `StepBar` and `NextStep`: the same guidance on the labs and the catalog, which are not slide lessons.
- Pictures: our own Blender renders, as WebP in `public/academy`.

Every old address keeps working. Old files are kept in `backup/academy-2026-12-24`, outside the website.

## Checks
Unit tests for the path and the progress rules; build, lint and design check; every Academy page viewed on desktop and phone, light and dark, with no sideways scroll.
