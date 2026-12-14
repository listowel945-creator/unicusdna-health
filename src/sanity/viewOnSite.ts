import type { DocumentActionComponent } from "sanity";
import { sitePath } from "./siteUrl";

/**
 * "View on site" button in the Studio. It opens the published page in a new tab.
 * Only shown once the document has been published, since drafts are not on the site.
 */
export const viewOnSite: DocumentActionComponent = (props) => {
  const path = sitePath(props.published as Parameters<typeof sitePath>[0]);
  if (!path) return null;
  return {
    label: props.draft ? "View live version" : "View on site",
    title: props.draft ? "Opens the published version. Publish first to see your latest changes." : "Opens this page on the site",
    onHandle: () => {
      window.open(`${window.location.origin}${path}`, "_blank", "noopener");
      props.onComplete();
    },
  };
};
