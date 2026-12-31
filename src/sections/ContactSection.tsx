import { ArrowRight, ArrowUp, Check, Copy, Download, ExternalLink, Mail } from "lucide-react";
import { type ReactNode } from "react";
import { contact } from "../data/portfolio";

interface ContactSectionProps {
  chapterLabel: ReactNode;
  emailCopied: boolean;
  onCopyEmail: () => void;
  onBackToCover: () => void;
}

export function ContactSection({
  chapterLabel,
  emailCopied,
  onCopyEmail,
  onBackToCover,
}: ContactSectionProps) {
  return (
    <section id="contact" className="slide">
      <div className="slide-scroll">
        <div className="slide-inner contact-inner">
          {chapterLabel}
          <div className="contact-copy">
            <p className="edition">
              06 / KONTAK <span>•</span> SIAP FEB 2027
            </p>
            <div className="masked-title">
              <h2>Mari berdiskusi.</h2>
            </div>
            <p>{contact.message}</p>
            <div className="contact-actions">
              <a className="button primary" href={`mailto:${contact.email}`}>
                <Mail size={15} /> Kirim Email
              </a>
              <button type="button" className="button secondary" onClick={onCopyEmail}>
                {emailCopied ? <Check size={14} /> : <Copy size={14} />}
                {emailCopied ? "Email Disalin" : "Salin Email"}
              </button>
              <a className="button secondary" href={contact.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </div>
          </div>

          <div className="contact-ledger">
            <a href={contact.linkedin} target="_blank" rel="noreferrer">
              <span>LINKEDIN</span>
              <strong>{contact.linkedinLabel}</strong>
              <ExternalLink size={14} />
            </a>
            <a href={contact.github} target="_blank" rel="noreferrer">
              <span>GITHUB</span>
              <strong>{contact.githubLabel}</strong>
              <ExternalLink size={14} />
            </a>
            <a href={`tel:${contact.phoneHref}`}>
              <span>TELEPON / WHATSAPP</span>
              <strong>{contact.phone}</strong>
              <ArrowRight size={14} />
            </a>
            <a href="/cv/Arjun-Sujarwo-CV.pdf" target="_blank" rel="noreferrer">
              <span>DOKUMEN</span>
              <strong>Unduh CV (PDF)</strong>
              <Download size={14} />
            </a>
          </div>

          <footer>
            <span>© 2026 ARJUN SUJARWO</span>
            <button type="button" onClick={onBackToCover}>
              KEMBALI KE ATAS <ArrowUp size={13} />
            </button>
            <span>{contact.location.toUpperCase()}</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
