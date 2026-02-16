export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell min-h-screen">
      {children}
    </div>
  );
}
