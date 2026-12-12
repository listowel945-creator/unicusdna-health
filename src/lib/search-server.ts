import "server-only";
import { getArticles, getMedicines, getMyths, getQandA, getVideos } from "./cms";
import { makeIndex } from "./search";

export async function buildSearchIndex() {
  const [articles, videos, myths, medicines, qanda] = await Promise.all([getArticles(), getVideos(), getMyths(), getMedicines(), getQandA()]);
  return makeIndex({ articles, videos, myths, medicines, qanda });
}
