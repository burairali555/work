import { Header } from "./header";
import { Footer } from "./footer";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 w-full bg-slate-50/50 dark:bg-slate-900/50">
        {children}
      </main>
      <Footer />
    </div>
  );
}
