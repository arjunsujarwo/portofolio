import { ArrowRight } from "lucide-react";
import { type ReactNode } from "react";
import { skillCategories, workflow } from "../data/portfolio";

interface SkillsSectionProps {
  chapterLabel: ReactNode;
}

export function SkillsSection({ chapterLabel }: SkillsSectionProps) {
  return (
    <section id="skills" className="slide">
      <div className="slide-scroll">
        <div className="slide-inner editorial-inner">
          {chapterLabel}
          <div className="section-heading">
            <span>03 / KOMPETENSI</span>
            <h2>Kompetensi</h2>
            <p>Ruang lingkup kerja, dari memahami kebutuhan hingga verifikasi.</p>
          </div>

          <div className="capability-table">
            {skillCategories.map((category, index) => (
              <article key={category.title}>
                <span className="entry-index">0{index + 1}</span>
                <h3>{category.title}</h3>
                <div className="capability-items">
                  {category.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="workflow">
            {workflow.map((step, index) => (
              <div key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{step}</strong>
                {index < workflow.length - 1 && <ArrowRight size={15} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
