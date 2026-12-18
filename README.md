# Selected work · Optimizely CMS and Next.js

[Explore the portfolio](https://optimizely-nextjs-portfolio.vercel.app/) · [Try the CMS demo](https://optimizely-nextjs-portfolio.vercel.app/demo) · [See the architecture](https://optimizely-nextjs-portfolio.vercel.app/architecture)

I built this learning project to show how the same four case studies can power a Next.js gallery and a Razor website. The [Optimizely CMS 13 backend](https://github.com/joshuawinningham/optimizely-cms-13) runs locally on .NET 10. This frontend uses Next.js App Router, React, TypeScript, Tailwind CSS and GraphQL.js.

**On Vercel**, the gallery uses a reviewed CMS 13 export. **On my Mac**, I can switch between the live CMS 13 feed and a separate [CMS 12 project](https://github.com/joshuawinningham/optimizely-cms-portfolio). Public visitors can practice editing one card without changing the gallery or the CMS.

![Selected work gallery with illustrated covers for four case studies](docs/portfolio.png)

## Try the publishing workflow

1. Open **CMS demo**, select TrueTourney and choose **Project screenshot** under **Thumbnail**. You can also edit the summary.
2. Compare **Draft** with **Published**. The draft shows the new image while the published card keeps the stadium.
3. Choose **Simulate publish**. The published card now shows your revision.
4. Inspect **GraphQL** for the original record. **Reset** restores the selected project. Reloading clears all practice edits.

The demo uses React state in the current page. It never writes to Optimizely or grants CMS access.

## How content reaches the page

```mermaid
flowchart LR
    A[Local CMS 13 editor] --> B[Published JSON feed]
    B -->|"npm run sync:cms13"| C[Validated snapshot]
    C --> D[GraphQL.js]
    B -->|Local development| D
    D --> E[Next.js server components]
    E --> F[Cards and case studies]
    G[Optional Optimizely Graph] -.->|Requires tenant| E
```

**Public deployment.** The checked-in [snapshot](content/projects.json) contains the source CMS version and four records exported from a local Optimizely CMS 13 site. The build runs a fixed GraphQL operation against that data and generates the website. Visitors never connect to the editor. Updating the public copy requires another export, review and deployment.

**Local development.** A separate mode fetches the published CMS feed on each request. Saving a private draft in the actual CMS leaves the frontend unchanged. Publish in the CMS and refresh the frontend to see the change. The [editor screenshot](public/images/editor.png) shows the original CMS 12 workspace.

**Optional SaaS integration.** The [server adapter](lib/delivery.ts) also supports a matching Optimizely Graph schema. Its HTTP contract has fixture tests. It has not been verified against a provisioned SaaS tenant. See the [content model and integration checklist](docs/graph.md).

## Run the project

Use Node.js 24 and npm. The default mode needs no account, database or environment variables.

```sh
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). The [project model](lib/model.ts) validates content. [Server components](app/page.tsx) handle rendering, while the layout switcher and [practice editor](components/workshop.tsx) handle interactions.

### Choosing a thumbnail in CMS 12 or 13

In the local editor, open **Selected work → TrueTourney → All Properties → Content**. Change **Thumbnail** from **Baseball stadium** to **Project screenshot**. While the change is a draft, the connected gallery still shows the stadium. Choose **Publish? → Publish Changes** and refresh the gallery. Both grid and list now show the application screenshot. Switch back to **Baseball stadium** and publish again to restore the illustration.

The CMS stores the choice on each project. The frontend maps the [approved thumbnail keys](lib/thumbnails.ts) to four bundled illustrations or the current screenshot. Changing the thumbnail leaves the detail image and route intact. Adding new illustration files requires updating both the picker options and the frontend assets.

### Using the separate CMS 12 feed

Start a compatible local CMS with an anonymous, published-only feed at `http://127.0.0.1:5086/api/projects`. Its records must match the fields in the sample snapshot. Additional keys are discarded. Add any new images to `public/images` before syncing.

- Run `npm run dev:cms` to preview the current feed at [localhost on port 5087](http://127.0.0.1:5087). This mode is restricted to local development.
- Run `npm run sync` to replace the snapshot after validating the feed and checking referenced images. Review `git diff -- content/projects.json` before committing. Confirm the text, links and screenshots are intended for public release.
- Restart in the default mode to check the snapshot without the CMS.

### Run next to the local CMS 13 project

With the companion CMS 13 backend running at [localhost:5088](http://localhost:5088/), run `npm run dev:cms13` and open [the CMS 13 gallery](http://127.0.0.1:5089/). This command sets `CONTENT_SOURCE=local` and `CMS_LOCAL_VERSION=13`. A separate development cache lets the CMS 12 and CMS 13 galleries run at the same time.

Edit TrueTourney in the [CMS 13 editor](http://localhost:5088/Optimizely/CMS/), publish and refresh the gallery. The server fetches the [published JSON](http://localhost:5088/api/projects) for each request and runs GraphQL.js locally. Use the following steps to refresh the public snapshot.

1. With the local CMS 13 site running, use `npm run sync:cms13`. This reads the published feed, validates its records and checks local image paths.
2. Run `git diff -- content/projects.json`. Confirm `cmsVersion` is 13 and remove any temporary demo text from the export before committing. The four original SVG covers remain in `public/covers`.
3. Test the production build before merging. Publishing in the editor updates local readers only. Vercel gets new content through a deployment.

The original `dev:cms` and `sync` commands still use CMS 12. Each export records its source version for the public labels.

## Verify a release

```sh
npm run lint
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The tests cover field mapping, invalid records, failed Graph responses, navigation, draft isolation, keyboard access, automated accessibility checks and responsive layouts. The browser suite starts the production server on loopback. Set `BASE_URL` to check an already deployed copy of the snapshot.

## Deployment

Import the repository as a Next.js project on Vercel. Use Node.js 24 and the default build command. Leave `CONTENT_SOURCE` unset for the exported portfolio. Deployments include only the frontend and public assets. The original editor, SQL database and credentials stay separate.
