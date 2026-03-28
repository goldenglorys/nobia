export default function Footer() {
  return (
    <footer className="border-t border-cream-border bg-cream-light/60 px-6 py-14">
      <div className="max-w-2xl mx-auto">
        {/* Location */}
        <div className="flex flex-col sm:flex-row gap-10 mb-12">
          <div className="flex-1">
            <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/60 mb-3">
              Find Us
            </p>
            <p className="font-serif text-2xl font-light text-espresso mb-1">
              Nobia Wax
            </p>
            <address className="not-italic font-sans text-sm text-espresso-muted leading-relaxed">
              Paasheuvelweg 40
              <br />
              1105 BJ Amsterdam
              <br />
              Netherlands
            </address>
          </div>

          <div className="flex-1">
            <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/60 mb-3">
              Hours
            </p>
            <div className="font-sans text-sm text-espresso-muted space-y-1">
              <div className="flex justify-between gap-8">
                <span>Wed & Sun:</span>
                <span className="text-espresso">10:00 – 18:00</span>
              </div>
              <div className="flex justify-between gap-8">
                <span>Mon, Tue, Thu – Sat:</span>
                <span className="text-espresso-muted/50">Closed</span>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <p className="font-sans text-2xs tracking-ultra uppercase text-espresso-muted/60 mb-3">
              Contact
            </p>
            <div className="font-sans text-sm text-espresso-muted space-y-1">
              <div>
                <a
                  href="tel:+31851155883"
                  className="hover:text-espresso transition-colors"
                >
                  +31 85 115 58 83
                </a>
              </div>
              <div>
                <a
                  href="mailto:nobiawax@outlook.com"
                  className="hover:text-espresso transition-colors"
                >
                  nobiawax@outlook.com
                </a>
              </div>
            </div>

            {/* Social */}
            <div className="flex gap-4 mt-5">
              <a
                href="https://www.instagram.com/nobiawax"
                aria-label="Instagram"
                target="_blank"
                className="w-8 h-8 border border-cream-border rounded-full flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all duration-200"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@nobiawax"
                aria-label="TikTok"
                target="_blank"
                className="w-8 h-8 border border-cream-border rounded-full flex items-center justify-center text-espresso-muted hover:border-espresso hover:text-espresso transition-all duration-200"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.32 6.32 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.73a4.85 4.85 0 0 1-1.01-.04z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Map links — Google + Apple */}
        <div className="w-full rounded-xl bg-cream-dark border border-cream-border overflow-hidden mb-10 flex items-center justify-center gap-6 py-5">
          <a
            href="https://www.google.com/maps/search/?api=1&query=Paasheuvelweg+40+1105+BJ+Amsterdam+Netherlands"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-sans text-sm text-espresso-muted hover:text-espresso transition-colors group"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
            <span>Google Maps</span>
            <svg
              className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M7 17L17 7M7 7h10v10" />
            </svg>
          </a>

          <div className="w-px h-5 bg-cream-border" />

          <a
            href="https://maps.apple.com/?address=Paasheuvelweg+40,+1105+BJ+Amsterdam,+Netherlands"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-sans text-sm text-espresso-muted hover:text-espresso transition-colors group"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            <span>Apple Maps</span>
            <svg
              className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M7 17L17 7M7 7h10v10" />
            </svg>
          </a>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-6 border-t border-cream-border">
          <p className="font-sans text-xs text-espresso-muted/50">
            © {new Date().getFullYear()} Nobia Wax. All rights reserved.
          </p>
          <p className="font-sans text-xs text-espresso-muted/40">
            Crafted with intention.
          </p>
        </div>
      </div>
    </footer>
  );
}
