# Beltora

**The store on one long belt.** An interactive 3D shop built with React, Three.js and GSAP.

![The opening view: a spiral chute feeding the conveyor belt](docs/screenshots/hero.webp)

## Overview

Beltora is a front-end demonstration of an online department store set inside a working sorting hall. Instead of browsing a grid, visitors scroll along a single conveyor belt that carries 24 products through six departments. They can pick a product up, turn it round, choose a colour and watch a suction arm pack it into an open carton. The carton rides on a small robot that follows them through the hall. At checkout it is sealed, labelled and driven to a delivery van.

The concept was inspired by the general experience of large online marketplaces such as Amazon: search first, clear departments, daily deals, a fast route to the cart and order tracking. The name, identity, code, 3D models, products and texts are original. Beltora is not affiliated with Amazon.

> Beltora is a demonstration. The products are fictional, no payment is taken and nothing is shipped.

## Project Objectives

- Turn a familiar shopping journey into a physical place, from the shelf to the van.
- Keep the 3D useful: every animation shows where a product is or what happened to it.
- Offer the complete store functions (search, filters, cart, checkout, tracking) next to the 3D scene.
- Stay smooth on ordinary laptops with integrated graphics.
- Remain usable with a keyboard, with reduced motion, and without WebGL.

## Features

### The 3D hall

- A conveyor path of six stations joined by bends, fed by a spiral chute and ending at a loading dock.
- 24 procedural product models, 23 of them in three colours and one in two.
- Scroll-driven travel in which the belt, the goods and the camera move together.
- A suction arm that lifts products off the belt and packs them into the carton.
- Drag to turn a product, the mouse wheel to move closer, and the left and right arrow keys to rotate it.
- A carton that shows up to 18 of the articles in the cart and grows as it fills.
- A checkout sequence in which the flaps close, the tape runs, the label lands and the robot drives to the van. It can be skipped.

### The store

- Search with suggestions, synonyms and tolerance for small typing mistakes.
- An **All goods** page with department, price and deal filters and four sort orders.
- Four **deals of the day**, chosen from the calendar date, each from a different department.
- A cart with quantities, delivery cost and a free delivery threshold.
- Checkout with validation and three delivery options, each with its own arrival date.
- Orders with a five-step timeline worked out from the clock.
- Saved products, and addresses such as `#item=lamp` that work with the back button.

## Technologies Used

| Technology | Version range | Role |
| --- | --- | --- |
| [React](https://react.dev) | ^19.3.1 | User interface |
| [Vite](https://vite.dev) | ^8.4.6 | Development server and build |
| [Three.js](https://threejs.org) | ^0.188.0 | 3D rendering |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | ^9.8.2 | React renderer for Three.js |
| [Drei](https://drei.docs.pmnd.rs) | ^10.7.9 | Environment lighting and performance monitoring |
| [GSAP](https://gsap.com) | ^3.15.1 | Camera transitions and animation sequences |
| [Lenis](https://lenis.darkroom.engineering) | ^1.3.32 | Smooth scrolling |
| [Zustand](https://zustand.docs.pmnd.rs) | ^5.1.1 | Application state and local persistence |
| Familjen Grotesk, Hanken Grotesk | ^6.0.0 | Self-hosted variable fonts from Fontsource |
| Node.js test runner | Built in | Unit tests |

The project is written in modern JavaScript (ES modules and JSX) and plain CSS.

## UI/UX Design

**One idea, carried through.** The belt is the navigation, the carton is the cart and the van is the order confirmation. Each interface element has a physical counterpart in the hall.

**Colour.** The interface uses solid colours. Every department has its own wall colour, which makes it recognisable from a distance and repeats in the navigation rail.

| Role | Colour |
| --- | --- |
| Header, footer and text on light surfaces | `#0f2a33` |
| Main actions | `#ffc83d` |
| Accent, robot and belt line | `#ff8f2b` |
| Reduced prices | `#b3330f` |
| Hall background | `#dfe6e3` |

**Typography.** Familjen Grotesk is used for headings, prices and signs in the hall. Hanken Grotesk is used for reading text.

**Accessibility.** Shelf labels are real buttons, the search field is a labelled combobox, form errors are linked to their fields and cart changes are announced to screen readers. Focus moves into panels and returns when they close. `Escape` closes the current view and `/` jumps to the search field. The `prefers-reduced-motion` setting is respected.

## Project Architecture

```mermaid
flowchart LR
  Scroll[Scroll, Lenis] --> Stage[stage.js, live values]
  Stage --> Scene[3D scene, React Three Fiber]
  Path[path.js, belt geometry] --> Scene
  UI[Panels and pages, React] <--> Store[store.js, Zustand]
  Store --> Scene
  Store <--> Local[(localStorage)]
  Rules[Shop rules in src/lib] --> UI
  Models[Procedural models] --> Scene
  Models --> Photos[Catalogue pictures]
```

- **`store.js`** holds what the shop knows: the current view, cart, saved products, orders and filters.
- **`stage.js`** holds values that change on every frame, such as the scroll position. They live outside React, so scrolling does not re-render the interface.
- **`path.js`** describes the belt as a single curve. Everything in the hall is placed by its distance along the belt, its distance from the belt and its height.
- **`src/models`** builds each product from code and merges its parts by material.
- **Shop rules** (search, deals, delivery, cart, packing and checkout) are plain functions with no React or Three.js dependency, which keeps them easy to test.

## Installation

**Requirements:** a recent version of [Node.js](https://nodejs.org) with npm, and a browser with WebGL 2 for the 3D view. The project was developed with Node.js 26.

Open a terminal in the project folder and install the dependencies:

```bash
npm install
```

## Getting Started

Start the development server:

```bash
npm run dev
```

Then open `http://localhost:5370`.

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build in `dist` |
| `npm run preview` | Serves the production build on port 5370 |
| `npm test` | Runs the unit tests |

## Project Structure

```text
beltora/
├── docs/screenshots/        Pictures used in this README
├── public/
│   ├── products/            Catalogue pictures, taken from the 3D models
│   └── favicon.svg
├── scripts/
│   └── thumbnails.mjs       Retakes the catalogue pictures
├── src/
│   ├── components/
│   │   ├── icons/           Icon set and logo
│   │   ├── scene/           Hall, belt, goods, arm, robot, van, camera, lights
│   │   └── ui/              Header, panels, pages, rail, footer
│   ├── data/                Departments and products
│   ├── hooks/               Scrolling, layout and routing
│   ├── lib/                 Shop rules, belt path, state
│   ├── models/              Procedural product models and textures
│   ├── styles/              Global stylesheet
│   ├── App.jsx
│   ├── main.jsx
│   └── studio.js            Photo studio for the catalogue pictures
├── tests/                   Unit tests
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

No environment variables or API keys are needed. The main settings are in the source files:

| Setting | File |
| --- | --- |
| Port, base path and build chunks | `vite.config.js` |
| Products, prices, colours and descriptions | `src/data/products.js` |
| Departments and wall colours | `src/data/departments.js` |
| Delivery options, prices and free delivery threshold | `src/lib/delivery.js` |
| Number of daily deals and discount rate | `src/lib/deals.js` |
| Belt shape, station length and product spacing | `src/lib/path.js` |
| Interface colours and fonts | `src/styles/index.css` |

**Adding a product.** Add an entry to `products.js` and export a model with the same `id` from a file in `src/models`. The catalogue test expects 24 products with four in each department, so update it as well.

**Retaking the catalogue pictures.** The script needs [Playwright](https://playwright.dev) and Microsoft Edge. Playwright is not a dependency of this project, so install it first or set the `PLAYWRIGHT` variable to an existing copy. With the development server running:

```bash
node scripts/thumbnails.mjs          # all products
node scripts/thumbnails.mjs lamp     # one product
```

## Screenshots & Preview

| Department on the belt | Product in the arm |
| --- | --- |
| ![Books and Desk department](docs/screenshots/department.webp) | ![Tin robot held by the suction arm](docs/screenshots/product.webp) |

| Packing | Parcel |
| --- | --- |
| ![The arm lowering a product into the carton](docs/screenshots/packing.webp) | ![Open carton with six products](docs/screenshots/parcel.webp) |

| Sealed and labelled | Loading the van |
| --- | --- |
| ![Closed carton with tape and label](docs/screenshots/sealed.webp) | ![Carton moving along the belt into the van](docs/screenshots/van.webp) |

| All goods | Orders |
| --- | --- |
| ![Catalogue page with filters](docs/screenshots/all-goods.webp) | ![Order with its timeline](docs/screenshots/orders.webp) |

## Video Presentation

A video presentation is not available yet.

## Performance & Optimization

- **Merged geometry.** The parts of each product are merged by material, which keeps the number of draw calls low.
- **Instancing.** Racks, cartons, belt legs and portals are drawn as instanced meshes.
- **Cheaper background.** Racks use plain boxes and simple shading, and are drawn after the foreground so that hidden pixels are skipped.
- **Travelling shadows.** One directional light follows the visitor, so a single compact shadow map covers the visible area.
- **Adaptive resolution.** The pixel ratio goes down when the frame rate drops and recovers when there is room.
- **On-demand work.** Only products near the visitor are mounted, and rendering stops while a full page covers the hall.
- **Code splitting.** The 3D scene loads separately from the interface, and catalogue pictures are lazy-loaded WebP files.

Measured on the production build at 1440 × 810 and a pixel ratio of 1, in an automated Microsoft Edge session on Intel UHD Graphics:

| Position | Frames per second | Draw calls |
| --- | --- | --- |
| Opening view | 86 | 117 |
| Sound & Screens | 91 | 143 |
| Toys | 89 | 157 |
| Loading dock | 104 | 137 |

Results vary with the device and screen resolution.

## Responsive Design

| Screen | Layout |
| --- | --- |
| Desktop | Four products in view, side panels and a labelled navigation rail |
| Tablet | Compact header, colour-only rail, side panels in landscape and bottom sheets in portrait |
| Mobile | Two-row header, one or two products in view, bottom sheets and a two-column catalogue |

The camera calculates its distance from the shape of the window and from the space left free by open panels, so the subject stays visible. The layout was checked in emulated viewports of 390 × 844, 820 × 1180, 1024 × 768, 1180 × 820, 1280 × 720 and 1440 × 810.

| Tablet | Mobile, opening | Mobile, department | Mobile, product |
| --- | --- | --- | --- |
| ![Tablet view](docs/screenshots/tablet.webp) | ![Mobile opening view](docs/screenshots/mobile-hero.webp) | ![Mobile department view](docs/screenshots/mobile-department.webp) | ![Mobile product view](docs/screenshots/mobile-product.webp) |

## Security

- The checkout has no payment fields and never asks for card details.
- The application has no backend and sends no personal data. The cart, saved products, orders and delivery address stay in the browser's `localStorage`, unencrypted.
- Visitors can delete their orders and address from the Orders page.
- Stored cart lines are checked against the catalogue when they are loaded, and unknown or invalid entries are discarded.
- User input is rendered through React, which escapes it, and form fields are validated and limited in length.
- Fonts, pictures and models are served with the application, with no third-party requests at run time.

A production store would need server-side prices, stock, authentication and a certified payment provider.

## Future Improvements

- Connect the catalogue, orders and tracking to a real backend.
- Add French and other languages.
- Add optional sound for the belt, the arm and the tape.
- Test on a wider range of physical phones and tablets, and in Safari and Firefox.
- Add automated end-to-end tests to the repository.
- Record a video presentation.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
