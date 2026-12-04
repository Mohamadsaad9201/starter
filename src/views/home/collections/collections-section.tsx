import Image from "next/image";

import { collectionCards } from "@/data/mocks/collections";

import { CollectionCard } from "./collection-card";
import { CollectionsReveal } from "./collections-reveal";
import { PARALLAX } from "./collections.config";

/**
 * The collections block — Get Layers "Hero 5 (Collections)", 1443:7.
 *
 * Two rows of two, and the widths swap between them: 560 + 788 above, 788 + 560
 * below, always 12 apart. That is a pair of flex rows rather than a grid,
 * because a grid would need a column template that changes per row and there is
 * nothing to align down the middle — the seam moves on purpose.
 *
 * Everything is in design units, so the block reproduces Figma exactly at 1440
 * and holds its proportions either side of it. No responsive rules yet.
 */
export const CollectionsSection = () => (
  <section
    aria-labelledby="collections-heading"
    className="collections relative isolate w-full overflow-hidden bg-surface text-content"
  >
    <Image
      src="/assets/block-1-hero/paper.png"
      alt=""
      aria-hidden
      fill
      sizes="100vw"
      className="z-0 object-cover"
    />

    <CollectionsReveal />

    <div
      className="collections__grid"
    >
      <div className="collections__row">
        <CollectionCard card={collectionCards[0]} depth={PARALLAX.photo[0]} />
        <CollectionCard card={collectionCards[1]} depth={PARALLAX.photo[1]} />
      </div>
      <div className="collections__row">
        <CollectionCard card={collectionCards[2]} depth={PARALLAX.photo[2]} />
        <CollectionCard card={collectionCards[3]} depth={PARALLAX.photo[3]} />
      </div>
    </div>
  </section>
);
