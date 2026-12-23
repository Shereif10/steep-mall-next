# Steep Mall

The Steep Mall page as a standalone Next.js project, in English (`/en`) and Arabic (`/ar`).

```
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

- `lib/content.ts`: every word of the page, both languages
- `lib/places.js`: positions of the points on the building and the names on the map
- `components/`: one file per section
- `lib/experience.js`: the background scene, the scroll and all the motion
- `app/globals.css`: the styles
- `public/`: pictures, brochure, fonts

The form is not connected yet: it checks the fields and sends nothing (`components/ContactForm.tsx`).
