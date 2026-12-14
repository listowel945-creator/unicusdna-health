import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { VideoCard } from "@/components/VideoCard";
import { getVideos } from "@/lib/cms";

export const metadata: Metadata = { title: "Health videos", description: "60-second health videos from health professionals." };

export default async function VideosPage() {
  const videos = await getVideos();
  return (
    <>
      <PageHero eyebrow="Watch" title="Health in 60 seconds" intro="Short, practical videos from health professionals. Videos only load when you tap play, to save your data." />
      <Container className="py-10">
        <h2 className="sr-only">All videos</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {videos.map((v) => <VideoCard key={v.slug} video={v} />)}
        </div>
        <p className="mt-10 text-center text-slate-600">
          Prefer reading? <Link href="/articles" className="font-bold text-helix underline">Browse articles</Link>
        </p>
      </Container>
    </>
  );
}
