import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { PhotoDelivery } from "@/components/PhotoDelivery";
import { UplinkTimeline } from "@/components/UplinkTimeline";
import { CharacterIndex } from "@/components/CharacterIndex";
import { FeaturedCosplay } from "@/components/FeaturedCosplay";
import { FanartShowcase } from "@/components/FanartShowcase";
import { SectionDivider } from "@/components/SectionDivider";
import { InstagramFeed } from "@/components/InstagramFeed";
import { SignalDivider } from "@/components/SignalDivider";
import { Footer } from "@/components/Footer";
import {
  getRecentEvents,
  getTimelineImages,
  getCharacterIndex,
  getFeaturedCosplay,
  getFanart,
} from "@/lib/data";
import { getInstagramFeed } from "@/lib/instagram";
import { INSTAGRAM_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export default async function Home() {
  const [events, timelineImages, characters, featuredCosplay, fanart, instagramPosts] =
    await Promise.all([
      getRecentEvents(),
      getTimelineImages(),
      getCharacterIndex(),
      getFeaturedCosplay(),
      getFanart(),
      getInstagramFeed(),
    ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        author: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Xymiku.39",
        url: SITE_URL,
        jobTitle: "Cosplay photographer",
        sameAs: [INSTAGRAM_URL],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="main-content">
        <Hero />
        <InstagramFeed posts={instagramPosts} />
        <PhotoDelivery events={events} />
        <UplinkTimeline images={timelineImages} />
        <CharacterIndex characters={characters} />
        <FeaturedCosplay images={featuredCosplay} />
        <FanartShowcase pieces={fanart} />
        <SectionDivider
          headline="UPLINK SYNTHESIS COMPLETE //"
          highlight="2021—2026"
          subtext="FIVE YEARS OF SIGNAL, ORGANIZED BY XYMIKU.39"
        />
      </main>
      <SignalDivider />
      <Footer />
    </>
  );
}
