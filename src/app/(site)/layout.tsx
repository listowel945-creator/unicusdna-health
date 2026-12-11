import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { ViewTracker } from "@/components/ViewTracker";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <MobileTabBar />
      <ViewTracker />
    </div>
  );
}
