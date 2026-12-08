# Manual accessibility review

Review of the Assignment 3 design. The homepage uses the framed introduction and stacked project panels. On Info, the header sits over the Toronto photograph as one full first viewport. An 88px fade joins the photograph to the automatic light or dark page surface. The original transparent portrait has no added frame, background, border, padding, or caption.

## Automated results

- AXE recorded **0 confirmed violations across 36 page states**: nine pages, light and dark themes, and widths of 1440px and 390px.
- The same states had no runtime errors, broken images, or horizontal overflow.
- The raw results retain **36 incomplete colour-contrast checks** requiring human review.
- The Work page’s heading order was corrected and all four theme/width states were checked again.
- The Info image height was corrected and all four theme/width states were checked again.

See [the report](axe-report.html), [raw results](axe-results.json), and [actual results screenshot](axe-results.jpg).

## Text over photographs

The Info photograph uses a dark overlay with 0.65 opacity on desktop and 0.72 on mobile. The road footer uses a neutral `#080808` overlay at 0.67 opacity. The review conservatively considered a pure-white image pixel behind each overlay. Cream text (`#f3f0e8`) has a contrast bound of 5.16:1 on Info and 6.10:1 on the road footer. The Info metadata colour (`#e4e7e4`) has a 4.72:1 bound with the desktop overlay. The darker mobile overlay further increases contrast. These checks cover the portfolio’s text over those photographs.

They do not evaluate or certify text embedded inside the original project screenshots, and they do not amount to a full WCAG assessment.

## Keyboard and interaction review

The twelve [interaction checks](interaction-results.txt) passed:

- The skip link reaches the main content with visible focus.
- Work and Info remain visible on mobile, in keyboard order, with visible focus. Résumé and LinkedIn are easy to reach.
- All three project panels link to their case studies. Copy remains above full-width images, and touch screens have visible static colour layers.
- Desktop hover and keyboard focus reveal the same project colour treatment.
- General inquiries hide project-budget fields and prepare a reviewable email draft. Project fields return when selected, and whitespace-only messages are rejected.
- Playground filters, switch, type scale, contrast calculation, and its mobile-navigation study work.
- All nine pages fit at 320px and 768px without horizontal scrolling.
- All nine pages also fit at 320px with 200% text in both themes. The Info introduction remains below the expanded header, and long labels wrap without hiding content.
- Browser theme changes apply immediately. Reduced motion stops entrance animations, and touch effects remain usable.
- Routes and responsive images load under a repository prefix. The résumé PDF also returns correctly.
- No JavaScript runtime errors occurred during these interaction checks.

The Playground mobile-navigation example is a study inside Playground. The site’s main navigation is the visible Work/Info pill.

## Final visual records

| Page and theme | Desktop | Mobile |
| --- | --- | --- |
| Home, light | [1440px](home-light-1440-full.jpg) | [390px](home-light-390-full.jpg) |
| Home, dark | [1440px](home-dark-1440-full.jpg) | [390px](home-dark-390-full.jpg) |
| Info, light | [1440px](info-light-1440-full.jpg) | [390px](info-light-390-full.jpg) |
| Info, dark | [1440px](info-dark-1440-full.jpg) | [390px](info-dark-390-full.jpg) |

The original portrait and supplied project artwork are unchanged. Info has four interest photographs: the uploaded grey BMW on wet pavement, a sketching desk, a code close-up, and a rainy Toronto street. The BMW image retains its full 1062 × 1448 portrait composition. The three sourced photographs use the [Unsplash License](https://unsplash.com/license). Photographer names and source links are retained in [the image metadata](../images/info/credits.json), with no photographer credits displayed on the Info page. The metadata identifies the uploaded image separately without a public-domain or third-party licence claim. Descriptive image text identifies meaningful content. The images illustrate interests and do not establish photographic authorship, project research evidence, or car ownership. The front-end and city sections link to Playground and the Students’ Union case study.

## Still to do

Publication requires approval. After publishing, check the live GitHub Pages URL and its asset paths. Direct contact-form delivery needs a connected service; the current form prepares an email draft. Coursework submission requires separate approval.

The incomplete AXE results remain available for review. Automated checks and this manual review have a limited scope and are not accessibility certification.
