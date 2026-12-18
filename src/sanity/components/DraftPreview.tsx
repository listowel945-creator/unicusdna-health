"use client";

import { Box, Card, Container, Heading, Stack, Text } from "@sanity/ui";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { ReactNode } from "react";
import { dataset, projectId } from "../env";
import { parseYouTube } from "../../lib/youtube";

type Span = { _type: string; text?: string; marks?: string[] };
type Block = { _type: string; _key?: string; style?: string; listItem?: string; children?: Span[]; tone?: string; text?: string };
type Doc = {
  _type?: string; title?: string; summary?: string; claim?: string; explanation?: string; verdict?: string;
  youtubeUrl?: string; body?: Block[]; keyLearning?: string;
  mainImage?: { asset?: { _ref?: string }; alt?: string };
};

const images = createImageUrlBuilder({ projectId: projectId || "missing", dataset });

function spans(children: Span[] = []): ReactNode {
  return children.map((c, i) => {
    let n: ReactNode = c.text;
    if (c.marks?.includes("strong")) n = <strong key={`b${i}`}>{n}</strong>;
    if (c.marks?.includes("em")) n = <em key={`i${i}`}>{n}</em>;
    return <span key={i}>{n}</span>;
  });
}

function Body({ blocks }: { blocks: Block[] }) {
  return (
    <Stack gap={4}>
      {blocks.map((b, i) => {
        if (b._type === "callout") {
          return (
            <Card key={b._key ?? i} padding={3} radius={2} tone={b.tone === "warning" ? "caution" : "primary"} border>
              <Text size={2}>{b.text}</Text>
            </Card>
          );
        }
        if (b._type !== "block") return null;
        if (b.style === "h2") return <Heading key={b._key ?? i} as="h2" size={2}>{spans(b.children)}</Heading>;
        return (
          <Text key={b._key ?? i} size={2} style={{ lineHeight: 1.6 }}>
            {b.listItem ? "• " : ""}
            {spans(b.children)}
          </Text>
        );
      })}
    </Stack>
  );
}

/**
 * "Preview" tab in the Studio. Shows the current draft, including changes not yet
 * published, so the editor can read it through before pressing Publish.
 */
export function DraftPreview({ document }: { document: { displayed: Doc } }) {
  const doc = document.displayed ?? {};
  const video = parseYouTube(doc.youtubeUrl);
  const img = doc.mainImage?.asset?._ref ? images.image(doc.mainImage).width(1200).fit("max").auto("format").url() : null;
  return (
    <Box padding={4}>
      <Container width={1}>
        <Stack gap={5}>
          <Card padding={3} radius={2} tone="primary" border>
            <Text size={1}>Draft preview: this shows unpublished changes. Readers see it only after you press Publish.</Text>
          </Card>
          <Heading as="h1" size={4}>{doc.title ?? doc.claim ?? "Untitled"}</Heading>
          {doc.verdict && <Text size={1} weight="semibold">Verdict: {doc.verdict}</Text>}
          {doc.summary && <Text size={3} muted>{doc.summary}</Text>}
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={doc.mainImage?.alt ?? ""} style={{ width: "100%", borderRadius: 8 }} />
          )}
          {doc._type === "video" &&
            (video ? (
              <div style={{ position: "relative", aspectRatio: video.isShort ? "9 / 16" : "16 / 9", maxWidth: video.isShort ? 340 : "100%" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                  title="Video preview"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, borderRadius: 8 }}
                />
              </div>
            ) : (
              <Card padding={3} radius={2} tone="caution" border>
                <Text size={2}>No video link yet. On the site this card will show &quot;Coming soon&quot;.</Text>
              </Card>
            ))}
          {doc.explanation && <Text size={2}>{doc.explanation}</Text>}
          {doc.body?.length ? <Body blocks={doc.body} /> : null}
          {doc.keyLearning && (
            <Card padding={3} radius={2} tone="positive" border>
              <Text size={2}><strong>Key learning: </strong>{doc.keyLearning}</Text>
            </Card>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
