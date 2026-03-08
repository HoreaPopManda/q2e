
export function Footer() {
  const version = "1.0.0-v2";
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-muted py-8 px-4 mt-auto">
      <div className="container mx-auto text-center space-y-4">
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto italic">
          Suitability scores are informational only and not medical advice. 
          Defer to professional triage and always seek emergency care for acute symptoms.
        </p>
        <div className="border-t border-border pt-4 flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground gap-2">
          <p>© {year} quick2emergency. All rights reserved.</p>
          <p>Build Version: {version} • Sydney, AU</p>
        </div>
      </div>
    </footer>
  );
}
