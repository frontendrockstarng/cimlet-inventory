import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-light-border bg-white py-8 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-accent">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
          <span className="font-semibold text-black-accent">
            CIMLET INNOVATION
          </span>
          <span className="hidden sm:inline text-light-border">|</span>
          <span>© {currentYear} Premium Laptop Inventory. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="hover:text-primary transition-colors"
          >
            Catalog
          </Link>
        </div>
      </div>
    </footer>
  );
}
