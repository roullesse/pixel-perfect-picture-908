<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Collective member emails use admin-authorized Brevo campaigns, with recipient confirmation and preserved opt-outs; never use Lovable app-email sending for broadcasts.
- Public product listings use the aggregate-only territory_catalog RPC through a public server function and shared query; no spot rows, coordinates, photos or access tips enter public catalogue responses, so paid-location privacy stays intact.
- Public product previews use explicitly fictional geography and illustrative examples, never real member locations; latest_spot_at is labelled as latest addition, not a verified inspection or update date.
- Promo codes live in `ambassador_codes`; pricing, discount and commission are computed only in the database (`promo_apply`, `create_order`) — the client mirror in `src/lib/coupon.ts` is display-only, so prices can't be tampered with.
- Buyers can only change `reference` on their own orders (trigger `orders_guard`), so tracking and commissions stay trustworthy.
- The order guard grants PayPal territory access atomically on buyer declaration; order-linked purchases and a durable grant timestamp prevent duplicate grants or restoring access after admin revocation, while payment status remains independently verified.
- The spot map uses Leaflet + OpenStreetMap tiles, not Google Maps: the managed Google key only works on Lovable domains, not urbexmaps.online.
- KML exports serialize only freshly re-read, RLS-filtered member spots; prepare the file before a separate download click to preserve mobile user activation and never export partial failed reads.
- Route heads use the shared SEO helper with leaf-only self-canonicals; public schemas reuse product and FAQ data to prevent contradictory claims.
- Each route declares a required sitemap decision; the router-derived sitemap excludes private subtrees and expands supported product types without exposing spots.
- Ambassador links use the public site origin and existing promo attribution, with a selectable public destination; never share preview-origin links with buyers.
- Territory pages `/urbex/$slug` derive slugs and parents from the aggregate catalogue only (`src/lib/territories.ts`); editorial copy lives in `src/content/territoires.ts`, zero-spot territories are noindex and left out of the sitemap.
- Each page shows its own FAQ set from `src/lib/faq.ts` and emits `faqSchema(sameItems)`, so displayed and structured FAQs never diverge.
- Blog posts and the free-map selection are static content modules under `src/content/`; the free map stays empty until verified public or owner-approved places are supplied.
- Homepage territory links derive from the shared aggregate catalogue and omit zero-spot regions; guide links derive from POSTS so published slugs are never guessed.
