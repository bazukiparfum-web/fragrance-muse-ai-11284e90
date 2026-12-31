# Homepage opening redesign

## Goal
Give the homepage a clearer first impression and a more visible quiz action, using your chosen layout: text on the left and bottles on the right on desktop, stacked on phones. Keep the existing dark-and-gold identity and bottle images.

## What the current code confirms
- The opening section uses a centred vertical layout, with the desktop buttons below the bottles.
- The fixed header has eight navigation links. The full menu appears at the desktop breakpoint, with an additional quiz button at larger widths.
- The opening section does not reserve consistent desktop space for the fixed header; the screenshot shows the eyebrow overlapping the navigation.
- Phones have a separate quiz button above the bottles, but the reassurance beneath the desktop quiz button is hidden on phones.
- The bottle images already have responsive image sources and fixed-size loading placeholders.

## Planned changes

### 1. Establish the desktop composition
- Use a constrained two-column opening section: approximately 45% text and 55% bottle display.
- Align the eyebrow, headline, introduction and actions to the left.
- Keep “Your Custom Fragrance, Crafted by AI” as the headline, with the italic second line.
- Shorten the introduction to: “Find your signature scent with AI, then personalise it before you order.” This is proposed wording, not a new performance claim.
- Reserve space below the fixed header and any welcome-back banner so the opening text never overlaps them.
- Aim to show the full primary action and reassurance at the screenshot’s desktop height without making the section feel cramped.

### 2. Put the action beside the message
- Place “Take the Quiz” immediately beneath the introduction.
- Keep the existing destination and click tracking.
- Show “Starts at ₹700 · Free delivery · Tweak before you order” beneath it on both desktop and phones.
- Make “Browse the Library” a quieter secondary action linking to the existing collection.
- Keep one visible primary quiz action within this opening section at each screen size.

### 3. Unify the bottle display
- Keep the larger turquoise bottle and smaller supporting bottles on desktop.
- Scale the composition to fit its column instead of letting the image widths dictate the section width.
- Soften the rectangular image edges into the dark surroundings using presentation-only blending or masking, checking that the bottles and labels remain sharp.
- Improve caption and badge readability without competing with the headline.
- Preserve responsive image loading, reserved image space and reduced-motion behaviour.

### 4. Make the header fit
- Keep every navigation destination and existing search, account, cart and admin behaviour.
- Show the compact menu whenever the full navigation cannot fit comfortably; tune spacing at wider sizes.
- Prevent the right-side controls from clipping or pushing the page beyond the screen.
- Do not remove shopping categories or add new navigation features.

### 5. Stack cleanly on smaller screens
- Switch to a stacked layout before the two-column composition becomes cramped.
- Order: headline and introduction → quiz button and reassurance → secondary action → bottle display.
- Keep the central bottle on narrow phones, matching the existing mobile approach.
- Use readable small text and comfortable touch targets, with no horizontal scrolling.

## Scope boundaries
Only the homepage opening section and the header’s sizing/spacing are in scope. Leave the sections below, product prices, quiz behaviour, checkout, sign-in, machine integration and security findings unchanged. Reuse existing images; no generated media or video is needed.

## Technical details
- Update `src/components/Hero.tsx` for the two-column structure and shared action placement.
- Update only presentation sizing and breakpoints in `src/components/Header.tsx` as needed.
- Use semantic colour tokens in `src/index.css` for any added styling; preserve the opening section’s existing dark background rather than retheming the whole site.
- Account for the header height and `--bz-banner-h` when positioning the opening content.
- Preserve existing image asset pointers, image priorities and CTA event identifiers.

## Verification after approval
- Inspect the running page at desktop sizes including 1080×803, 1280×800 and 1440×900, plus 768px tablet and 375px/414px phone widths.
- Check header clearance, unclipped controls, readable text, full quiz action and reassurance, and no horizontal overflow.
- Exercise quiz and collection links, compact menu, search and cart opening.
- Inspect image loading and reduced-motion presentation.
- Read the latest build checks and run relevant existing tests before reporting completion.

## Success criteria
The first screen clearly communicates custom AI fragrance, presents an obvious quiz action, and displays the bottles as one premium composition—without overlap, clipped navigation or losing the current brand identity.
