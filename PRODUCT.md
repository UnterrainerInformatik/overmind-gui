# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **The owner (admin and developer):** builds the system, sets up devices, plans, cameras and switches, and uses every part of the GUI.
- **The household (partner and children):** everyday operation only: house state (home / away / asleep), shutters, TV, lights, audio. They must never need setup knowledge.
- **Guests and others (babysitter, visitors):** use the wall tablet without any introduction. Whatever they find must be safe and self-explaining.

## Product Purpose

Overmind GUI is the front end of a self-built smart home system for one family home with its garden and pool garden. It shows the live state of the house (lights, plugs, shutters, window contacts, climate, heat pump, PV and battery, cameras, presence, alarms) and lets the household operate it. Success: the frequent actions take one tap on the wall tablet, and anyone can see at a glance what is going on in the house.

## Positioning

Built for exactly one property: the real site plan (house with three floors, Garten oben, Garten unten, Pool-Garten) is the main navigation, and every device sits at its real place on it. There is no generic room/device list as the primary model.

## Operating Context

- **Wall tablet, 1024x600 (most important):** read in passing from one to two metres away, tapped by the whole family and guests. Design and test for it first.
- **PC (second):** setup and closer inspection.
- **Phone (emergency operation):** extra taps are acceptable there.
- Live data arrives over SSE from the own backend; a dark red page background means the SSE connection is lost and the page does not work. This is wanted and stays.
- The kiosk pages (`/app/kiosk*`) are the actual user interface on all device classes. The classic pages (Appliances, Plans, Switches, WindowContacts, System) are admin tools for the owner and may stay plainer.

## Capabilities and Constraints

- Vue 2 + Vuetify 2 + TypeScript, Node 14; colours, type scale and z-index come from design tokens (`npm run lint` checks them).
- Dark theme only; the light theme was removed.
- The status bar on top and the audio bar at the bottom are always present and never change height; an alarm must not shift or distort anything. Only dialogs may cover the audio bar.
- Frequent actions are always one tap on the start page, never in a submenu: switch home / away / asleep, shutters ground floor down, TV, shutters first floor up, shutters parents' bedroom to nap and back.
- One plan with a tool bar (Licht, Fenster/Klima, Audio, ...) instead of separate pages; the three floors of the house stay side by side on the tablet.
- Plan elements are placed once, in coordinates of the original map; regions and phone floors are computed crops, never placed a second time.
- The audio operation (bar, popups over the page, plan with labelled tool bar) is the model the older kiosk pages move toward.
- Languages: German (de-AT) primary, English (en-US) second.
- The dev server talks to the live backend: writes are real.

## Brand Commitments

- Name: Overmind.
- Voice: short, plain German labels the whole family understands.

## Evidence on Hand

- Real site plan and minimap: `ai/mocks/gesamtplan*.png`, `ai/mocks/minimap*.png`, `src/assets/plan.png`; generator outside the repo.
- Tappable prototype at 1024x600: `ai/mocks/kiosk-mock.html` (garden devices, climate values and audio zones in it are invented).
- Behaviour is specified in `openspec/specs/` (kiosk-*, design-tokens, readable-display, accessible-controls, ...).
- Live device data only from the backend; do not invent devices, rooms or values as if they were real.

## Product Principles

1. Count taps on the wall tablet first; never add a tap there for a frequent action.
2. The house plan is the interface: devices are found where they are.
3. Calm and stable: fixed bars, no layout shift, red only for alarms and errors.
4. Safe for everyone: guests and children can operate without breaking setup; destructive actions are confirmed.
5. Kiosk for living, classic pages for administration.

## Accessibility & Inclusion

- Readable from one to two metres on the 1024x600 wall tablet: large type and clear contrast (WCAG AA as minimum, full white text on state fills).
- Large touch targets for children and guests.
