import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFounder } from '../data/founders';
import { collections, type Collection } from '../data/site';
import { Avatar } from '../components/Avatar';
import { ProductIcon } from '../components/ProductIcon';
import { EmptyState, PageHeader, SectionHeading } from '../components/Feedback';
import { ProductCard } from '../components/ProductCard';

function collectionProducts(collection: Collection, allProducts: ReturnType<typeof useApp>['allProducts']) {
  return collection.productSlugs
    .map((slug) => allProducts.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));
}

export function CollectionsPage() {
  const { allProducts } = useApp();

  return (
    <>
      <PageHeader
        eyebrow="Curated by founders"
        title="Collections worth stealing."
        description="Shortlists with a point of view. Each collection is put together by a founder who has used these tools, or built them, and knows where they fit."
        accent="lime"
      >
        <div className="head-stats">
          <span className="head-stat">
            <strong>{collections.length}</strong> curated collections
          </span>
          <span className="head-stat">
            <strong>48</strong> hand-picked spots
          </span>
          <span className="head-stat">
            <strong>0</strong> paid placements
          </span>
        </div>
      </PageHeader>

      <div className="container page-body">
        <div className="collections-grid">
          {collections.map((collection, index) => {
            const curator = getFounder(collection.curatorId);
            const items = collectionProducts(collection, allProducts);
            const preview = items.slice(0, 5);

            return (
              <Link
                key={collection.slug}
                to={`/collections/${collection.slug}`}
                className={`collection-card collection-card--${collection.accent}`}
              >
                <div className="collection-card__top">
                  <span className="collection-card__number">0{index + 1}</span>
                  <span className="collection-card__count">{items.length} products</span>
                </div>
                <h2>{collection.title}</h2>
                <p>{collection.description}</p>
                <div className="collection-card__stack" aria-hidden="true">
                  {preview.map((product) => (
                    <ProductIcon key={product.id} glyph={product.glyph} tone={product.tone} size="sm" />
                  ))}
                  {items.length > preview.length && (
                    <span className="collection-card__more">+{items.length - preview.length}</span>
                  )}
                </div>
                <div className="collection-card__footer">
                  <span className="collection-card__curator">
                    <Avatar founder={curator} size="xs" />
                    Curated by {curator.name}
                  </span>
                  <span className="collection-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={20} strokeWidth={2.6} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <section className="collection-cta panel">
          <div>
            <p className="eyebrow">Built something useful?</p>
            <h2>Your product could be in the next collection.</h2>
            <p>
              Submit it to LaunchGecko. Curators browse new launches every week and pick tools that fit a real workflow,
              not the biggest budget.
            </p>
          </div>
          <Link to="/submit" className="btn btn--primary">
            Submit a Product
            <ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}

export function CollectionDetailPage({ slug }: { slug: string }) {
  const { allProducts } = useApp();
  const collection = collections.find((item) => item.slug === slug);

  if (!collection) {
    return (
      <div className="container page-body">
        <EmptyState
          icon={Layers}
          title="That collection is not here"
          message="It may have been renamed, or the link may be incomplete. Browse all curated collections instead."
          actionLabel="View all collections"
          to="/collections"
        />
      </div>
    );
  }

  const curator = getFounder(collection.curatorId);
  const items = collectionProducts(collection, allProducts);
  const related = collections.filter((item) => item.slug !== collection.slug).slice(0, 3);

  return (
    <>
      <PageHeader
        eyebrow="Curated collection"
        title={collection.title}
        description={collection.description}
        accent={collection.accent}
      >
        <div className="collection-byline">
          <Avatar founder={curator} size="sm" />
          <span>
            Curated by{' '}
            <Link to={`/founders/${curator.handle}`} className="inline-link">
              {curator.name}
            </Link>{' '}
            · {items.length} products
          </span>
          <Link to="/collections" className="btn btn--ghost btn--small">
            All collections
          </Link>
        </div>
      </PageHeader>

      <div className="container page-body">
        <SectionHeading
          eyebrow="The shortlist"
          title="Inside this collection"
          description="Every product opens to a full page with updates, maker details and discussion."
        />
        <div className="featured-grid collection-products">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <section className="related-collections" aria-labelledby="related-collections-heading">
          <SectionHeading id="related-collections-heading" eyebrow="Keep browsing" title="More collections" />
          <div className="collections-grid collections-grid--related">
            {related.map((item) => {
              const itemCurator = getFounder(item.curatorId);
              return (
                <Link
                  key={item.slug}
                  to={`/collections/${item.slug}`}
                  className={`collection-card collection-card--${item.accent} collection-card--compact`}
                >
                  <span className="collection-card__count">{item.productSlugs.length} products</span>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <div className="collection-card__footer">
                    <span className="collection-card__curator">
                      <Avatar founder={itemCurator} size="xs" />
                      {itemCurator.name}
                    </span>
                    <span className="collection-card__arrow" aria-hidden="true">
                      <ArrowUpRight size={20} strokeWidth={2.6} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
