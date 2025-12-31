import { Link } from "wouter";
import { SiFacebook, SiInstagram } from "react-icons/si";
import { Button } from "@/components/ui/button";
import logoUrl from "@assets/TDA_LogoMar2025_TransBg_1767164559651.png";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <img src={logoUrl} alt="Trupti Dance Academy" className="h-10" />
            <p className="text-sm text-muted-foreground">
              Dance, fitness, and wellness for all ages in Melissa, Texas.
            </p>
            <div className="flex gap-2">
              <Button size="icon" variant="ghost" asChild>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-facebook"
                  aria-label="Facebook"
                >
                  <SiFacebook className="h-5 w-5" />
                </a>
              </Button>
              <Button size="icon" variant="ghost" asChild>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-instagram"
                  aria-label="Instagram"
                >
                  <SiInstagram className="h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground" data-testid="link-footer-home">
                Home
              </Link>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground" data-testid="link-footer-about">
                About
              </Link>
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground" data-testid="link-footer-classes">
                Classes
              </Link>
              <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground" data-testid="link-footer-contact">
                Contact
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Classes</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground">
                Kids (4-7)
              </Link>
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground">
                Kids (7-12)
              </Link>
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground">
                Teens
              </Link>
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground">
                Adults
              </Link>
              <Link href="/classes" className="text-sm text-muted-foreground hover:text-foreground">
                BollyX Fitness
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Policies</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground" data-testid="link-footer-faq">
                FAQ
              </Link>
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
                Refund Policy
              </Link>
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
                Privacy Policy
              </Link>
              <Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">
                Terms of Service
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Trupti Dance Academy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
