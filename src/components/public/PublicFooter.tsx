import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Youtube, Linkedin, MapPin, Phone, Mail } from 'lucide-react';
import { Modal } from '../ui/Modal';

export function PublicFooter() {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-[#151A19] text-[#F5F2EA] border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Introduction */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-6 bg-[#FF6347]" />
              <span className="font-editorial font-extrabold text-2xl tracking-wider text-white">
                SHADOZZZ GYM
              </span>
            </div>
            <p className="text-sm text-[#A8B0A8] leading-relaxed max-w-sm">
              A boutique unisex fitness studio engineered for structured strength training,
              conditioning, and sustainable coaching in the heart of Indiranagar, Bengaluru.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { label: 'Instagram', icon: Instagram, href: '#contact' },
                { label: 'YouTube', icon: Youtube, href: '#contact' },
                { label: 'LinkedIn', icon: Linkedin, href: '#contact' },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="w-9 h-9 rounded-md border border-white/15 flex items-center justify-center text-[#A8B0A8] hover:text-white hover:border-[#FF6347] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-editorial text-sm font-bold tracking-widest text-white uppercase">
              Studio
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8B0A8]">
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Shadozzz
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-white transition-colors">
                  Facilities
                </a>
              </li>
              <li>
                <a href="#trainers" className="hover:text-white transition-colors">
                  Coaching Team
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-white transition-colors">
                  Classes &amp; Workshops
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Contact &amp; Location
                </a>
              </li>
            </ul>
          </div>

          {/* Memberships */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-editorial text-sm font-bold tracking-widest text-white uppercase">
              Memberships
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8B0A8]">
              <li>
                <Link to="/join/pkg-monthly" className="hover:text-white transition-colors">
                  Monthly Essential
                </Link>
              </li>
              <li>
                <Link to="/join/pkg-quarterly" className="hover:text-white transition-colors">
                  Quarterly Sculpt
                </Link>
              </li>
              <li>
                <Link to="/join/pkg-annual" className="hover:text-white transition-colors">
                  Annual Elite Unisex
                </Link>
              </li>
              <li>
                <Link to="/join/pkg-pt-hybrid" className="hover:text-white transition-colors">
                  12-Week Transformation PT
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-[#FF6347] hover:underline font-medium">
                  Member &amp; Staff Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-editorial text-sm font-bold tracking-widest text-white uppercase">
              Visit Us
            </h4>
            <div className="space-y-3 text-sm text-[#A8B0A8]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6347] shrink-0 mt-0.5" />
                <span>42 Apex Boulevard, 12th Main Road, Indiranagar, Bengaluru 560038</span>
              </p>
              <p className="flex items-center gap-2.5 font-mono text-xs">
                <Phone className="w-4 h-4 text-[#FF6347] shrink-0" />
                <span>+91 98450 22109</span>
              </p>
              <p className="flex items-center gap-2.5 text-xs">
                <Mail className="w-4 h-4 text-[#FF6347] shrink-0" />
                <span>hello@shadozzzgym.studio</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8B0A8]">
          <p>© 2026 Shadozzz Gym Unisex Fitness Studio. Interactive Frontend Demonstration.</p>
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors"
            >
              Membership Terms
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy Policy (Demo)' : 'Membership Terms & Conditions (Demo)'}
        size="md"
      >
        <div className="space-y-3 text-sm text-[#5A635E] leading-relaxed">
          {legalModal === 'privacy' ? (
            <>
              <p>
                This website is a frontend-only demonstration prototype built for Shadozzz Gym
                Unisex Fitness Studio. Any personal information entered during enrollment or login
                is stored solely in your browser’s local storage for demonstration continuity.
              </p>
              <p>
                No real payment details are transmitted, and you can erase all simulated session
                changes anytime using the Reset Demo Data action inside the studio workspace.
              </p>
            </>
          ) : (
            <>
              <p>
                Shadozzz Gym memberships are personal and non-transferable. Travel freeze privileges
                apply to Quarterly (7 days), Semi-Annual (14 days), and Annual Elite (30 days)
                plans.
              </p>
              <p>
                Personal Training appointments require 24-hour rescheduling notice. All pricing shown
                in this prototype is for client presentation purposes.
              </p>
            </>
          )}
        </div>
      </Modal>
    </footer>
  );
}
