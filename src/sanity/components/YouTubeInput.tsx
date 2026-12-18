"use client";

import { Card, Flex, Stack, Text } from "@sanity/ui";
import type { UrlInputProps } from "sanity";
import { parseYouTube } from "../../lib/youtube";

/** The normal link box, plus a live player of the pasted video so it can be checked before publishing. */
export function YouTubeInput(props: UrlInputProps) {
  const url = props.value;
  const video = parseYouTube(url);
  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {url && video && (
        <Card radius={2} overflow="hidden" border style={{ maxWidth: video.isShort ? 260 : 480 }}>
          <div style={{ position: "relative", aspectRatio: video.isShort ? "9 / 16" : "16 / 9" }}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}`}
              title="Video preview"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />
          </div>
          <Card padding={2} tone="positive">
            <Text size={1}>This is the video readers will see. If it says &quot;Video unavailable&quot;, set it to Public or Unlisted on YouTube.</Text>
          </Card>
        </Card>
      )}
      {url && !video && (
        <Card padding={3} radius={2} tone="caution" border>
          <Flex>
            <Text size={1}>No video found in this link, so the site will show &quot;Coming soon&quot;. Open the video itself on YouTube, tap Share, then Copy link.</Text>
          </Flex>
        </Card>
      )}
    </Stack>
  );
}
