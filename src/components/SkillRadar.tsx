import { motion } from "framer-motion";
import { playerAttributes } from "../data/portfolio";
import { hardwareSpring } from "../utils/projectHelpers";

const CX = 150;
const CY = 122;
const MAX_RADIUS = 72;
const LABEL_RADIUS = 98;

const radarPoints = playerAttributes.map((attribute, index) => {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / playerAttributes.length;
  const radius = MAX_RADIUS * (attribute.value / 100);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const textAnchor: "start" | "middle" | "end" =
    Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";
  const side: "left" | "center" | "right" =
    Math.abs(cos) < 0.2 ? "center" : cos > 0 ? "right" : "left";
  return {
    ...attribute,
    x: CX + cos * radius,
    y: CY + sin * radius,
    axisX: CX + cos * MAX_RADIUS,
    axisY: CY + sin * MAX_RADIUS,
    labelX: CX + cos * LABEL_RADIUS,
    labelY: CY + sin * LABEL_RADIUS + (Math.abs(cos) < 0.2 ? (sin < 0 ? -4 : 10) : 4),
    textAnchor,
    side,
  };
});

const radarPath = radarPoints.map(({ x, y }) => `${x},${y}`).join(" ");
const radarRings = [0.25, 0.5, 0.75, 1].map((scale) =>
  playerAttributes
    .map((_, index) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * index) / playerAttributes.length;
      return `${CX + Math.cos(angle) * MAX_RADIUS * scale},${CY + Math.sin(angle) * MAX_RADIUS * scale}`;
    })
    .join(" "),
);

export function SkillRadar() {
  return (
    <div className="radar-wrap" data-inspect-label="KOMPONEN: SKILL_RADAR / UAT: 95%">
      <motion.svg
        className="radar-chart"
        viewBox="0 0 300 244"
        role="img"
        aria-label="Diagram radar kompetensi QA dan analisis sistem"
      >
        <g className="radar-grid">
          {radarRings.map((points, index) => (
            <polygon key={index} points={points} />
          ))}
          {radarPoints.map((point) => (
            <line key={point.name} x1={CX} y1={CY} x2={point.axisX} y2={point.axisY} />
          ))}
        </g>

        <motion.polygon
          className="radar-area"
          points={radarPath}
          initial={{ strokeDashoffset: 540, opacity: 0.2 }}
          whileInView={{ strokeDashoffset: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={hardwareSpring}
        />

        {radarPoints.map((point) => (
          <g key={point.name}>
            <circle className="radar-node" cx={point.x} cy={point.y} r="4" />
            <text
              className="radar-label"
              x={point.labelX}
              y={point.labelY}
              textAnchor={point.textAnchor}
            >
              {point.name}
            </text>
            <text
              className="radar-value"
              x={point.labelX}
              y={point.labelY + 12}
              textAnchor={point.textAnchor}
            >
              {point.value}%
            </text>
          </g>
        ))}
      </motion.svg>

      {radarPoints.map((point) => (
        <button
          className="radar-point"
          key={point.name}
          type="button"
          data-side={point.side}
          style={{ left: `${(point.x / 300) * 100}%`, top: `${(point.y / 244) * 100}%` }}
          title={`${point.name}: ${point.value}% — ${point.note}`}
          aria-label={`${point.name} ${point.value} persen. ${point.note}`}
        >
          <span>
            {point.name} ({point.value}%) — {point.note}
          </span>
        </button>
      ))}
    </div>
  );
}
