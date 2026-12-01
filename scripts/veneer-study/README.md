# Hollywood Smile interactive veneer study

The Hollywood Smile landing page shows how direct composite can close a small gap and restore worn incisal edges. Its five chapters follow a synthetic maxillary arch from the initial examination through build-up, polishing and the final result. Eight teeth change shape in place, from the right first premolar through the left first premolar. Four posterior teeth provide context. Visitors can turn the arch horizontally with a drag or the left and right arrow keys. Pressing Play starts the treatment. Pause holds the current state for inspection.

## Page integration

`app/[locale]/hollywood-mosoly/page.tsx` renders `components/VeneerPage.tsx`. On the main landing page, `VeneerPage` mounts the study immediately after `SmileCalculator` and before the offers section. The `!slug` guard confines it to the landing page. The clinic imports the client component directly.

```tsx
import DirectVeneerStudy from '@/components/direct-veneer/DirectVeneerStudy';

<DirectVeneerStudy locale="hu" mode="manual" />
```

- Mount one instance per document. The study's entry anchor is `#mosoly-atalakulas`. The heading ID is `smile-study-title`. The keyboard skip link targets the next section, `#ajanlatok`. Preserve that destination after the study or update the link to the next section's ID when moving the component.
- In the clinic's manual mode the panel stays in normal document flow at all widths. Vertical swipes scroll the page. The treatment stays at its current state until the visitor starts or resumes playback. When the playing model leaves the viewport, playback pauses. The optional scroll mode links progress to the page and pins the panel on wider screens with a fine pointer. Set `--head` on the study root in `study.module.css` to match the host header height (80 px here).
- Place the study outside independently scrolling or overflow-clipped layout wrappers. The module uses `overflow-x: clip` on the document when the study is present so horizontal clipping preserves viewport-based sticky positioning.
- To transfer the study, copy `components/direct-veneer/` and `public/images/veneer-study/`. Both `content.ts` and `types.ts` import the `VeneerLocale` type from `@/lib/veneerI18n`. The host must resolve that alias and type, or supply the equivalent local union `'hu' | 'en' | 'de' | 'sk'`. Text and chapter labels are in `content.ts`, and the CSS module controls the portrait layout, palette and typography.
- The clinic uses Next.js 16.3.1, React and React DOM 19.2.8, Three.js 0.183.2 and Lucide React for control icons. TypeScript builds use `@types/three`. The live renderer loads on the client when visible and uses WebGL 2, native gzip decompression and typed arrays. Posters support the loading, reduced-motion and fallback states.

## Component API

The default export accepts `DirectVeneerAnimationProps` from `components/direct-veneer/types.ts`.

| Prop | Behavior |
| --- | --- |
| `locale` | Selects Hungarian (default), English, German or Slovak via `hu`, `en`, `de` or `sk`. |
| `mode`, `progress` | `manual` enables free inspection and button-driven playback. Its stage labels report progress. The other modes are `scroll`, `autoplay` and `controlled`. Omitting both props selects scroll. Supplying only normalized `progress` selects controlled mode. |
| `onProgressChange`, `onSeek` | The first callback observes normalized progress. In controlled mode a chapter click requests a value through `onSeek` for the parent to apply to `progress`. Chapter buttons are read-only without that callback. Pass callbacks from a client component. |
| `speed`, `duration` | Playback multiplier and base duration in seconds. Defaults are 1 and 17.5. Manual scrolling follows the visitor's position. |
| `quality`, `mobile` | Quality accepts `auto`, `low`, `medium` or `high`. Auto selects the low mesh at widths up to 700 px. Medium uses high geometry with a smaller pixel budget than high. `mobile.quality` and `mobile.maxDpr` override the narrow layout. |
| `camera` | Optional `zoom` multiplier (0.5–2.5) and `orbit` and `elevation` offsets in degrees. |
| `reducedMotion`, `disabled` | `auto` follows the system motion preference. `always` selects the reduced-motion still presentation and `never` permits animated rendering independently of that preference. `disabled` also selects the still presentation. |
| `assetBase` | Public URL prefix for all runtime files. Defaults to `/images/veneer-study`. Preserve the supplied filenames when changing the prefix. |

## Building and verifying the assets

The clinic's Next.js build uses the checked-in assets. From the repository root, `npm run dev` starts the development app. Use `npm run build` and `npm start` for the production build and server with the clinic's normal environment.

To regenerate geometry and data textures, install the checkout's dependencies and run these commands from the repository root with Node 22.18 or newer.

```sh
node scripts/veneer-study/bake.mjs
node scripts/veneer-study/check-bake.mjs
```

The bake writes both `arch-*.dvm` meshes and `surface-*.dvt` textures into `public/images/veneer-study/`. The checker regenerates the source mesh in memory, compares every decoded quantized component and index, checks topology and interpolated volume, and verifies the texture data and untreated posterior positions. The three WebP stills (`poster.webp`, `before.webp`, `after.webp`) are separate captures of the renderer. Refresh those captures when changing the art direction or morphology.

| Quality | Enamel triangles | Gingival triangles | Packed geometry | Packed texture |
| --- | ---: | ---: | ---: | ---: |
| High | 72,576 | 28,574 | 433,577 B | 209,779 B |
| Low | 32,256 | 13,868 | 217,342 B | 52,850 B |

DVM2 stores 14-bit positions, 12-bit displacement, 11-bit normal fields, 8-bit semantic coordinates and contact occlusion, and 16-bit indices. The encoder writes modular first differences into byte planes and compresses the result with gzip. Each quality level decodes to two draw meshes and one packed data texture. The runtime codec uses browser APIs and works under the clinic's existing content security policy.

## Measured page behavior

On the production build, Chrome 158 on an Apple M3 Pro opened the landing page with an empty browser cache and optional analytics disabled. The initial viewport requested zero model or texture files and created zero WebGL contexts. Between landing and entering the study, the browser transferred approximately 948 kB at 1440 × 900 or 597 kB at 390 × 844. These totals include resources fetched on approach, including the portrait, poster and deferred renderer. The mobile simulation drew about 60 frames per second over a 1.4-second playback sample using the host GPU. Physical handset performance will vary. Once the study left the viewport, both layouts recorded zero further draw calls during the observation window. With reduced motion or WebGL unavailable, the page displayed the still comparison.

## Anatomy, rights and clinical review

The geometry uses millimetres, with positive Y toward the maxilla and positive Z toward the camera. The modeled central, lateral and canine widths are 8.55, 6.72 and 7.62 mm. The gingiva follows the individual cervical margins into the interdental papillae. The largest modeled incisal extension is 1.37 mm and the greatest anterior depth change is 0.81 mm. These are measurements of this illustrative case. [Crown morphology and gingival shape](https://pmc.ncbi.nlm.nih.gov/articles/PMC5582099/) · [Maxillary dimensions in 384 subjects](https://pmc.ncbi.nlm.nih.gov/articles/PMC6345900/) · [Gingival contours and proximal contacts](https://pubmed.ncbi.nlm.nih.gov/28253188/).

The procedural arch, gingiva, material data map and derived dental stills are original project assets and may be used, modified and redistributed commercially. The portrait depicts a fictional subject and was generated with Higgsfield Soul 2.0, job `415e0660-84f3-4f3d-a43d-f5251f49d339`. Use the portrait under the generating account's applicable Higgsfield terms. Retain the Three.js MIT notice in `public/images/veneer-study/THREE-LICENSE.txt` and the installed Lucide package's ISC and Feather MIT notices when redistributing their code or icons.

The animation simplifies bonding, layering and finishing into continuous surface changes. It illustrates the external crowns and gingiva only. Functional occlusion, roots, opposing teeth and patient-specific treatment planning are outside its scope. A restorative dentist should review the representative proportions, margins, shade and narrative before using the study as clinical guidance.
