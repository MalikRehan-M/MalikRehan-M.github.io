# Portfolio

My portfolio site: https://malikrehan-m.github.io/

Built with Next.js, React, TypeScript and Tailwind CSS. It is exported as a static site and deployed to GitHub Pages with GitHub Actions on every push to `main`.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `out/`.

## The Angular table

The table in the live demo section is a separate Angular 21 app in [`angular-table`](angular-table). It is built as a custom element, `<mm-table>`, and the React page loads it as a micro front end when a visitor gets near it. The rows are sample data.

It draws only the rows in view, and columns can be sorted, moved and resized with a mouse, touch or the keyboard (Alt with an arrow key moves a column).

```bash
cd angular-table
npm install
npm run build
```

The build copies the bundle to `public/ng/table.js`, which is committed so the site can deploy without building Angular.

## Motion

Animations run only when `<html data-motion="on">`. A small script sets it before the first paint from the visitor's system setting, or from the choice they saved in the menu (Ctrl K).

The previous version of the site is on the `gh-pages` branch.
