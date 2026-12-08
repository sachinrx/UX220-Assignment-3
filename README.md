# Portfolio Rebuild V3 — UX220 Assignment 3

My UX and product design portfolio, updated for Assignment 3. A framed introduction and large, vertically stacked project panels help visitors see my work quickly. Perry Wang’s portfolio informed the navigation, neutral colours, and generous project scale. My signature, typography, writing, and real project artwork make the page my own.

The website uses plain HTML, CSS, and JavaScript, with Tailwind for the typography and colour theme. Compiled CSS is included. The finished files can run on GitHub Pages without a GitHub build step.

## Preview locally

With [Node.js](https://nodejs.org/) installed, open a terminal in this folder and run:

```sh
node scripts/serve.mjs
```

Open `http://127.0.0.1:3020/`. Keep the terminal open while previewing. Press Ctrl+C to stop it. Previewing the compiled site only requires Node.js.

## Edit and check

- Edit each page’s `index.html` for its content.
- Edit `assets/direction.css` for the shared direction and homepage layout.
- Edit `assets/info.css` for the Info page layout.
- Edit `styles/tailwind.css` for the Tailwind theme tokens and source styles. `assets/tailwind.css` is the compiled output.
- Keep the original project images, portrait, résumé, and credits with the site.

Install the development tools before rebuilding or running the audit:

```sh
npm install
```

Recompile Tailwind after changing its source:

```sh
npm run build
```

Check navigation and local asset paths:

```sh
npm run check
```

Run the automated AXE audit and interaction checks:

```sh
npm run audit
npm run test:interaction
```

The final AXE audit recorded **0 confirmed violations across 36 page states**: nine pages, two themes, and widths of 1440px and 390px. It found no runtime errors, broken images, or horizontal overflow in those states. The raw results retain **36 incomplete colour-contrast checks** for human review.

The final checks cover the updated Info hero, portrait, and shared neutral styling. Twelve interaction checks passed, covering the skip link, visible Work/Info focus, three case-study links, project hover and focus colours, touch colours, contact validation and drafts, Playground controls, themes, reduced motion, repository paths, and the résumé PDF. All nine pages fit at 320px and 768px, and at 320px with 200% text in both themes. The Info introduction stays clear of the navigation when text is enlarged.

Read [the results report](checks/axe-report.html), [raw AXE results](checks/axe-results.json), [the actual results screenshot](checks/axe-results.jpg), [interaction results](checks/interaction-results.txt), and [manual review notes](checks/MANUAL-REVIEW.md). These checks have a defined scope and do not certify every part of WCAG or text inside the original project images.

### Final page screenshots

| Page and theme | Desktop | Mobile |
| --- | --- | --- |
| Home, light | [1440px](checks/home-light-1440-full.jpg) | [390px](checks/home-light-390-full.jpg) |
| Home, dark | [1440px](checks/home-dark-1440-full.jpg) | [390px](checks/home-dark-390-full.jpg) |
| Info, light | [1440px](checks/info-light-1440-full.jpg) | [390px](checks/info-light-390-full.jpg) |
| Info, dark | [1440px](checks/info-dark-1440-full.jpg) | [390px](checks/info-dark-390-full.jpg) |

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Work | `work/index.html` |
| German AutoTech | `work/german-autotech/index.html` |
| Laurier Students’ Union | `work/laurier-students-union/index.html` |
| Consent Is Golden | `work/consent-is-golden/index.html` |
| Info | `about/index.html` |
| Résumé | `resume/index.html` |
| Contact | `contact/index.html` |
| Playground | `playground/index.html` |

## GitHub Pages

Relative paths let the site work at a domain root or inside a repository path.

1. Copy this folder’s **contents** into the root of a GitHub repository, or into its `docs` folder. Keep the hidden `.nojekyll` file.
2. Commit and push the files when ready.
3. In the repository’s **Settings → Pages**, choose **Deploy from a branch**.
4. Select the branch and `/ (root)` or `/docs`, matching where the files were copied.
5. Save and open the URL GitHub provides. Check the case studies, images, résumé download, and contact page at that URL.

No GitHub Actions build is needed. The checked-in HTML and compiled CSS are the website. This work prepares the files locally; publishing and coursework submission are separate steps.

## Design reference and my changes

The reference is [Perry Wang’s Work page](https://perryw-2023.webflow.io/) and [Info page](https://perryw-2023.webflow.io/info). I carried over the centred Work/Info pill, framed type introduction, large project panels, clear spacing, and the Info page’s composition. My SVG signature sits on the left, while Résumé and LinkedIn remain easy to find on the right.

The neutral foundation uses near-black `#101010`, charcoal `#242424`, and off-white `#f2f2f2`. Shared navigation, forms, case-study framing, and footer surfaces follow this palette. The original project artwork keeps its own colours. The browser’s light or dark preference selects the theme automatically. Manrope keeps body copy and navigation readable. Cormorant Garamond adds character to the headings, with restrained italic emphasis.

The stacked project panels use my original artwork. Each has a colour response near the pointer on hover and a corresponding keyboard-focus treatment. Touch devices use static project colours. Reduced-motion preferences simplify the movement.

The Info header sits directly over the Toronto image, making the first viewport one continuous composition. A short fade connects the photograph to the page’s light or dark surface. My original transparent portrait is unframed, with its added background, border, padding, and caption removed.

Four interest photographs connect making, BMW design, front-end experimentation, and city navigation. The uploaded grey BMW photograph keeps its full, uncropped portrait composition. The three sourced photographs use the [Unsplash License](https://unsplash.com/license). Photographer credits and source links stay in [the image metadata](images/info/credits.json), with no photographer names or credit links displayed on Info. The metadata separately identifies the uploaded photograph. The code section links to Playground; the city section links to the Students’ Union case study. The images illustrate interests without claiming personal photographic authorship or car ownership.

## Project content and contact

The project order is German AutoTech, Laurier Students’ Union, then Consent Is Golden. The case studies retain their project facts and team credits. German AutoTech shows brand and website design work; booking and revenue effects remain unmeasured. The Students’ Union findings come from a four-student prototype study. Consent Is Golden reports 15 survey responses and three prototype testers. Proposed implementation work is identified as a next step.

The existing résumé and LinkedIn link remain available. The contact form prepares an email draft for `hello@sachinuxd.com`. A visitor reviews the draft and opens it in an email app, or uses the direct email link. Connecting a service for direct form delivery is future work.

## Assignment and presentation

The local checks cover static hosting paths, navigation, Tailwind styling, automatic themes, professional content and media, a visible connection to the Lab 7 reference, and accessibility evidence. The live GitHub Pages URL still needs to be checked after publication.

Assignment 3 is due **December 8, 2026**. The portfolio and presentation artifact have separate submission areas: [Assignment 3 Dropbox](https://mylearningspace.wlu.ca/d2l/lms/dropbox/user/folder_submit_files.d2l?db=287897&ou=655727) and [Presentation Dropbox](https://mylearningspace.wlu.ca/d2l/lms/dropbox/user/folder_submit_files.d2l?db=287900&ou=655727). Confirm the closing time in the course before submitting.

## Before submission

- Include the actual AXE report and results screenshot with the review evidence.
- Review the local preview and presentation notes.
- Confirm the GitHub Pages URL after deployment.
- Keep direct contact-form delivery listed as future work.
- Obtain my approval before publishing, then separate approval for each coursework submission after I review the final links or files.
