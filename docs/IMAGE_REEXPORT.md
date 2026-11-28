# Image re-export list

Target sizes for re-exporting image originals so every image renders at **2× (retina) density**
at its current on-page size. Nothing in the layout or CSS changes: export a larger file with the
**same filename and aspect ratio** and the site picks it up automatically.

## How to use

1. Re-export each file below from its source (Figma, PSD, After Effects, etc.) at **at least** the
   target width, keeping the same aspect ratio.
2. Replace the file in `_src/assets/` with the same name. Don't upscale an existing export: a
   bigger file with no new detail won't look sharper.
3. Run `npm run build` and spot-check.

**Which column?** "≤1920px screens" covers laptops and most desktop monitors. "2560px screens"
also covers large monitors, and for a few hero images it's noticeably bigger.

GIFs get heavy fast at 2×. If a 2× GIF is too large, a looping MP4 through the `lazyVideo`
shortcode is usually much smaller, but that changes the asset type, so it's your call.

## Files (74 of 90 images)

| File | Current | Target, ≤1920px screens | Target, 2560px screens | Used on |
|---|---|---|---|---|
| `apple/apple_component.png` | 2832×1908 | ✓ already 2× | 3330×2244 | Home, leia, google-beam, branding, motion, design-code |
| `apple/apple_component_system.png` | 1430×588 | 2020×831 | 2020×831 | apple |
| `apple/apple_component_variations.png` | 1324×646 | 2020×986 | 2020×986 | apple |
| `brand/orosa/orosa_animation_bottle_fall.gif` | 1080×1350 | 1390×1738 | 1390×1738 | branding |
| `brand/orosa/orosa_animation_hands_fall.gif` | 1080×1350 | 1390×1738 | 1390×1738 | branding |
| `brand/orosa/orosa_brand_hero.jpg` | 1500×500 | 2180×727 | 2930×977 | branding |
| `brand/orosa/orosa_brand_overview.jpg` | 1920×1080 | 2810×1581 | 2810×1581 | branding |
| `brand/orosa/orosa_collection_fall.jpg` | 1920×960 | 2800×1400 | 2800×1400 | branding |
| `brand/orosa/orosa_dieline_shipping_box.png` | 2630×2376 | 2810×2539 | 2810×2539 | branding |
| `brand/orosa/orosa_insert_marketing.jpg` | 1920×1038 | 2020×1092 | 2020×1092 | branding |
| `brand/orosa/orosa_packaging_bottles.jpg` | 2460×1230 | 2800×1400 | 2800×1400 | branding |
| `brand/orosa/orosa_shipping_box.jpg` | 1920×1038 | 2020×1092 | 2020×1092 | branding |
| `brand/vesca/vesca_brand_hero.jpg` | 1920×658 | 2810×963 | 2810×963 | branding |
| `brand/vesca/vesca_insert_marketing.jpg` | 1920×1038 | 2020×1092 | 2020×1092 | branding |
| `brand/vesca/vesca_insert_pr_back.jpg` | 1080×1388 | 2020×2596 | 2020×2596 | branding |
| `brand/vesca/vesca_insert_pr_front.jpg` | 1080×1388 | 2020×2596 | 2020×2596 | branding |
| `brand/vesca/vesca_packaging_retail_1.jpg` | 1920×960 | 2800×1400 | 2800×1400 | branding |
| `brand/vesca/vesca_packaging_retail_2.jpg` | 2400×1330 | 3750×2078 | 5030×2787 | Home, leia, apple, google-beam, branding, motion, design-code |
| `brand/vesca/vesca_pr_box_exterior.jpg` | 1920×1038 | 2020×1092 | 2020×1092 | branding |
| `brand/vesca/vesca_pr_box_interior.jpg` | 1920×1038 | 2020×1092 | 2020×1092 | branding |
| `brand/vesca/vesca_pr_box_unboxing.jpg` | 1920×1038 | 2810×1519 | 2810×1519 | branding |
| `brand/vesca/vesca_product_lifestyle_1.jpg` | 1920×960 | 2800×1400 | 2800×1400 | branding |
| `brand/vesca/vesca_product_lifestyle_2.jpg` | 1920×960 | 2800×1400 | 2800×1400 | branding |
| `brand/vesca/vesca_product_lifestyle_3.jpg` | 1920×960 | 2180×1090 | 2930×1465 | branding |
| `brand/vesca/vesca_shipping_box.jpg` | 1920×1080 | 2810×1581 | 2810×1581 | branding |
| `design-code/gennum/gennum_animation_1.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/gennum/gennum_animation_2.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/gennum/gennum_animation_3.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/gennum/gennum_animation_4.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/gennum/gennum_animation_5.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/gennum/gennum_animation_6.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/modsans/modsans_controlpoints_co.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/modsans/modsans_controlpoints_so.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/modsans/modsans_graph_quick.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/modsans/modsans_letters_xo.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/modsans/modsans_styles.gif` | 800×1000 | 2020×2525 | 2020×2525 | design-code |
| `design-code/modsans/modsans_word_the.gif` | 800×800 | 2020×2020 | 2020×2020 | design-code |
| `design-code/prjct_pxl/prjct_pxl_thumbnail.gif` | 1280×720 | 2020×1136 | 2020×1136 | design-code |
| `design-code/prjct_pxl/prjct_pxl_visual_1.jpg` | 1920×1080 | 2020×1136 | 2020×1136 | design-code |
| `design-code/prjct_pxl/prjct_pxl_visual_2.jpg` | 1920×1080 | 2020×1136 | 2020×1136 | design-code |
| `design-code/prjct_pxl/prjct_pxl_visual_3.jpg` | 1920×1080 | 2020×1136 | 2020×1136 | design-code |
| `design-code/prjct_pxl/prjct_pxl_visual_4.jpg` | 1920×1080 | 2020×1136 | 2020×1136 | design-code |
| `design-code/viral_melt/viral_melt_composition_1.jpg` | 1350×1350 | 2020×2020 | 2020×2020 | design-code |
| `design-code/viral_melt/viral_melt_composition_2.jpg` | 1350×1350 | 2020×2020 | 2020×2020 | design-code |
| `design-code/viral_melt/viral_melt_sketch.jpg` | 1350×1350 | 2020×2020 | 2020×2020 | design-code |
| `google/google_beam_demo.gif` | 800×450 | 2180×1226 | 2930×1648 | google-beam |
| `google/google_beam_eye_contact.gif` | 960×540 | 2020×1136 | 2020×1136 | google-beam |
| `google/google_beam_meeting_fatigue.gif` | 960×540 | 2020×1136 | 2020×1136 | google-beam |
| `google/google_beam_overview.jpg` | 1006×742 | 2480×1829 | 3330×2456 | Home, leia, apple, google-beam, branding, motion, design-code |
| `google/google_beam_turn_taking.gif` | 960×540 | 2020×1136 | 2020×1136 | google-beam |
| `leia/leia_app_camera.jpg` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_app_leiaflix.jpg` | 1920×1200 | 2800×1750 | 2800×1750 | leia |
| `leia/leia_app_leialink.jpg` | 1920×1200 | 2800×1750 | 2800×1750 | leia |
| `leia/leia_appicons_family.png` | 1920×922 | 2800×1345 | 2800×1345 | leia |
| `leia/leia_colors_palette.png` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_design_system_overview.png` | 2560×3620 | 2810×3974 | 2810×3974 | leia |
| `leia/leia_logomark_specs.png` | 1920×1550 | 2020×1631 | 2020×1631 | leia |
| `leia/leia_player_overlay_ui.jpg` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_social_showcase.gif` | 1080×788 | 2180×1591 | 2930×2138 | leia |
| `leia/leia_typography_specs.png` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_wallpaper_gradients.jpg` | 1920×1200 | 2760×1725 | 3330×2081 | Home, leia, apple, google-beam, branding, motion, design-code |
| `leia/leia_wallpaper_prismatic.jpg` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_wallpaper_vibrant.jpg` | 1920×1200 | 2020×1263 | 2020×1263 | leia |
| `leia/leia_wordmarks_product.png` | 1920×1550 | 2020×1631 | 2020×1631 | leia |
| `motion/fuze_rsvp_ice_cream.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/fuze_rsvp_margarita.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/fuze_rsvp_popsicle.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/insideout_drivein_branding.gif` | 960×456 | 1920×912 | 1920×912 | motion |
| `motion/insideout_drivein_logo.gif` | 960×456 | 1920×912 | 1920×912 | motion |
| `motion/nestle_purelife_cranberry_raspberry.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/nestle_purelife_lemon.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/nestle_purelife_pomegranate_lemon.gif` | 960×540 | 1920×1080 | 1920×1080 | motion |
| `motion/scotiabank_arena_exterior.jpg` | 1920×1080 | 2020×1136 | 2020×1136 | motion |
| `motion/scotiabank_arena_logo_animation.gif` | 960×540 | 2180×1226 | 2930×1648 | Home, leia, apple, google-beam, branding, motion, design-code |

## How these were measured

Each page was rendered in Chromium at 390, 768, 1024, 1280, 1440, 1920 and 2560px wide. For each
image, the needed width is 2 × its largest on-screen size (for `object-fit: cover` images, based on
whichever dimension the crop is constrained by), rounded up to the nearest 10px. The
16 images not listed are already 2× everywhere; 1 more only fall short on 2560px screens.

Notes:
- `vesca_packaging_retail_2.jpg` needs ~5000px only on 2560px screens, on Design + Code: there the
  "Selected work" list has five cards, so the last one spans the whole row.
- Phones (≤540px) get an automatically generated 1080px version that is always 2× there, so these
  targets come from tablet and desktop sizes.
