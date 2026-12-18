# Connecting a SaaS tenant

The public demo runs from an Optimizely CMS 13 snapshot queried locally with GraphQL.js. This is the intended contract for a future Optimizely CMS (SaaS) tenant. Optimizely Graph generates its schema from the actual content type. Verify the field names and sort syntax in that tenant before switching the site.

1. Obtain a CMS (SaaS) instance with Optimizely Graph access. Use [Optimizely's setup guide](https://docs.optimizely.com/cms-saas/docs/get-started-saas) to set up editor roles and content types.
2. Create a content type with Graph key `PortfolioProject` and the following properties. Use plain text for strings. Keep links and screenshot paths as strings so the query can read scalar values.
3. Run `npm run --silent graph:sample` to print example field values. Enter them for one record, publish it to the intended public audience, and wait for indexing. The script only prints sample data.
4. Verify the [Portfolio query](../lib/delivery.ts) in GraphiQL using the tenant schema. Check field casing, locale, site scope, sorting, and the endpoint for your region. The adapter targets the documented `https://cg.optimizely.com/content/v2` endpoint, reads up to 50 records and expects unique slugs. A shared tenant may need site and language filters.
5. Configure `CONTENT_SOURCE=graph` and `OPTIMIZELY_GRAPH_SINGLE_KEY` in a private local environment file or Vercel preview settings. Use a [read-only single key](https://docs.optimizely.com/graph/docs/single-key). Keep credentials out of the repository and browser bundle. Avoid management keys.
6. Test preview first. Verify the source label, card and case study. Save an unpublished change, check the public response stays unchanged, then publish and verify again after indexing. The frontend fails visibly if the query fails. Restore snapshot mode by unsetting the source and redeploying.

| Field | Type | Meaning |
| --- | --- | --- |
| ProjectSlug | String | Unique lowercase route segment with optional hyphens |
| ProjectTitle | String | Card heading and detail title |
| ProjectCategory | String | Section label |
| Summary | String | Required introduction, up to 300 characters |
| TechnologyList | String | Comma-separated technologies |
| Challenge | String | Problem the application addresses |
| Approach | String | Implementation decisions |
| ProjectLink | String | Public HTTPS URL |
| Thumbnail | String | One of `true-tourney`, `art-party`, `inventory`, `scale-visibility` or `screenshot`. The last option requires a ScreenshotPath. |
| ScreenshotPath | Optional string | Existing path such as `/images/true-tourney.png` or null |
| DisplayOrder | Integer | Ascending display position |

The current code handles delivery of public content. Editor authentication, Visual Builder preview, mutation APIs and private drafts are outside its scope.
