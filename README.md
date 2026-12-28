# Mohammad Ayan Khan’s portfolio

A single-page site built with Vite and TypeScript. The portrait, PDF, contact card, illustrations, and fonts are served locally. No backend or API keys are required.

## Run locally

Use Node.js 22.12 or a compatible newer release with npm. In the project root, run the following commands. Windows PowerShell users can substitute `npm.cmd` for `npm`.

```sh
npm ci
npm run dev
```

Run `npm run build` to check types and create `dist/`. Run `npm run preview` to serve the production build locally.

## Deploy on Vercel

Extract the archive and use the directory containing `package.json` as the project root. Import the source repository in Vercel, or run `npx vercel` in that directory for a preview and `npx vercel --prod` when ready to publish.

`vercel.json` selects Vite, builds with `npm run build` and serves `dist/`. No environment variables are needed.

The downloadable résumé contains a phone number and email address. Both will be public once the site is deployed. The contact card and QR code contain the name, email, GitHub and LinkedIn links.

## Interactions

- Drag the portrait badge to swing and tilt it. Swipe horizontally on a touchscreen. Vertical gestures scroll the page.
- Click, tap or use Enter or Space on the badge to reveal a contact QR code. The Save contact link at the bottom downloads the same details directly.
- Turn on reduced motion in your operating system to disable the spring and flip animation.
- Open the project performance notes, education or certifications with the expandable headings.

## Maintenance

- Change page content and links in `index.html`. Keep the résumé, contact file and QR code in sync when contact details change.
- Replace the photo and PDF in `public/` using their existing filenames. To rebuild the QR after editing `public/ayan-khan.vcf`, run `npx --package=qrcode qrcode -t svg -o public/contact.svg < public/ayan-khan.vcf` from a POSIX shell.
- Change type, layout and colors in `src/style.css`. The 3D transforms, gesture handlers and Motion springs are in `src/badge.css` and `src/badge.ts`.
- The time in Bhubaneswar, active navigation and email-copy button are managed by `src/main.ts`.
- Both project covers and the badge artwork are SVGs in `public/`. The local font packages supply DM Sans, Newsreader and Caveat. Their licenses are included in `public/`.
