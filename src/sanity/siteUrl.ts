/** Where a Sanity document appears on the public site, or null if it has no page. */
export function sitePath(doc: { _type?: string; slug?: { current?: string } } | null | undefined): string | null {
  const slug = doc?.slug?.current;
  switch (doc?._type) {
    case "article":
      return slug ? `/articles/${slug}` : "/articles";
    case "practiceNote":
      return slug ? `/practice-notes/${slug}` : "/practice-notes";
    case "medicineGuide":
      return slug ? `/medicines/${slug}` : "/medicines";
    case "video":
      return slug ? `/videos#${slug}` : "/videos";
    case "myth":
      return slug ? `/myths#${slug}` : "/myths";
    case "qanda":
      return "/ask";
    case "person":
      return "/about";
    default:
      return null;
  }
}
