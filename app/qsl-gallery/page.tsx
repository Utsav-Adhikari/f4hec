import SiteHeader from "../site-header";
import QslCardGallery from "./qsl-card-gallery";
import { readCmsContent } from "../../lib/cms";

export default async function QslGalleryPage() {
  const cms = await readCmsContent();
  const cards = Object.values(cms.qsl.cards);
  return (
    <>
      <SiteHeader />
      <main>
        <QslCardGallery cards={cards} title={cms.qsl.title} />
      </main>
    </>
  );
}
