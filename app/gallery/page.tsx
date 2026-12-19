import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GalleryBrowser } from "@/components/GalleryBrowser";
import { getAllEvents } from "@/lib/data";

const GALLERY_DESCRIPTION =
  "Every shoot in the Xymiku.39 Hatsune Miku cosplay photography archive — search by event name and open your gallery.";

export const metadata: Metadata = {
  title: "Full Archive",
  description: GALLERY_DESCRIPTION,
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Full Archive // XYMIKU.39",
    description: GALLERY_DESCRIPTION,
    url: "/gallery",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "XYMIKU.39 archive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Full Archive // XYMIKU.39",
    description: GALLERY_DESCRIPTION,
    images: ["/og-image.jpg"],
  },
};

export default async function GalleryPage() {
  const events = await getAllEvents();

  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen border-b border-cyan/15 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <p className="font-technical text-[11px] tracking-[0.3em] text-cyan">
            <span aria-hidden="true">◆ </span>FULL ARCHIVE
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            ALL EVENTS
          </h1>
          <p className="mt-2 max-w-md font-technical text-sm text-mute">
            Every shoot in the archive, {events.length.toLocaleString()} and counting.
          </p>

          <div className="mt-10">
            <Suspense fallback={<p className="font-technical text-sm text-mute">LOADING...</p>}>
              <GalleryBrowser events={events} />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
