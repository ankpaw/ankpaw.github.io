import Portfolio from "@/components/portfolio/Portfolio";
import { getAllPosts } from "@/lib/blog";

export const revalidate = 60;
export default async function Home() {
  const posts = await getAllPosts().catch((err) => {
    console.error("Unable to load portfolio articles", err);
    return [];
  });
  return (
    <Portfolio
      posts={posts
        .slice(0, 3)
        .map(({ slug, title, date }) => ({ slug, title, date }))}
    />
  );
}
