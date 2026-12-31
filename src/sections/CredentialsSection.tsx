import { type ReactNode } from "react";
import { credentials, education } from "../data/portfolio";

interface CredentialsSectionProps {
  chapterLabel: ReactNode;
}

export function CredentialsSection({ chapterLabel }: CredentialsSectionProps) {
  return (
    <section id="credentials" className="slide">
      <div className="slide-scroll">
        <div className="slide-inner editorial-inner">
          {chapterLabel}
          <div className="section-heading">
            <span>05 / REKAM JEJAK</span>
            <h2>Pendidikan &amp; kredensial</h2>
            <p>Catatan pendidikan, organisasi, dan pencapaian resmi.</p>
          </div>

          <div className="credentials-layout">
            <div className="education-column">
              <div className="education-title">
                <img
                  src="/images/education/ubsi-logo.webp"
                  alt="Logo Universitas Bina Sarana Informatika"
                  width={66}
                  height={66}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span>
                    {education.period} — {education.graduationTarget} (TARGET)
                  </span>
                  <h3>{education.institution}</h3>
                  <p>
                    {education.program} • {education.schedule} • {education.semester}
                  </p>
                </div>
              </div>
              <div className="gpa-line">
                <span>INDEKS PRESTASI KUMULATIF</span>
                <strong>
                  {education.gpa} <small>/ 4,00</small>
                </strong>
              </div>
              <div className="course-line">
                <span>MATA KULIAH RELEVAN</span>
                <div>
                  {education.courses.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
              <div className="org-line">
                <span>ORGANISASI</span>
                <div>
                  {education.organizations.map((organization) => (
                    <p key={organization.name}>
                      {organization.name} <small>{organization.period}</small>
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div className="ledger">
              <div className="ledger-heading">
                <span>01—03</span>
                <strong>SERTIFIKASI &amp; PELATIHAN</strong>
              </div>
              {credentials.map((credential) => (
                <article key={credential.marker}>
                  <span>{credential.marker}</span>
                  <div>
                    <h3>{credential.title}</h3>
                    <p>{credential.details}</p>
                    {credential.documentUrl && credential.verifyUrl && (
                      <div className="ledger-links">
                        <a href={credential.documentUrl} target="_blank" rel="noreferrer">
                          LIHAT PDF
                        </a>
                        <a href={credential.verifyUrl} target="_blank" rel="noreferrer">
                          VERIFIKASI
                        </a>
                      </div>
                    )}
                  </div>
                  {credential.status && <em>{credential.status}</em>}
                  {credential.score && <strong>{credential.score}</strong>}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
