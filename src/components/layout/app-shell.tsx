import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell h-[100dvh] overflow-hidden bg-background print:h-auto print:overflow-visible print:bg-white">
      <div className="relative flex h-full overflow-hidden print:h-auto print:overflow-visible">
        <Sidebar />
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden print:h-auto print:overflow-visible">
          <Topbar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden print:overflow-visible">
            <div className="relative z-10 mx-auto flex w-full min-w-0 max-w-[1600px] flex-col space-y-4 px-4 py-5 md:space-y-6 md:px-6 md:py-6 print:max-w-none print:space-y-0 print:px-0 print:py-0">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
