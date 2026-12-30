# leonwalder

My personal website, built with Astro and TypeScript: [leonwalder.com](https://leonwalder.com/)

The page is one canvas of small spheres next to the text. As you scroll, they rebuild themselves into a different data structure for each section:

| Section | Shape |
| --- | --- |
| About | Single node |
| Education | Stack |
| Experience | Linked list |
| Projects | Tree |
| Interests | Graph |
| Contact | Pointer |

The 3D is written from scratch on a 2D canvas, without a graphics library. If a window is too small for the shapes, you get a plain page instead.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`, which is served by Cloudflare Workers.

## Where things are

| Path | Contents |
| --- | --- |
| `src/content/site.ts` | All text and links |
| `src/components/` | Page sections and UI parts |
| `src/scripts/spheres/` | Shapes, drawing, layout and scrolling |
| `src/styles/tokens.css` | Colours for the light and dark theme |
