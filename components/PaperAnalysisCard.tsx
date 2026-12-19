import type { ReactNode } from "react";
import { Card } from "@/components/Card";

export function PaperAnalysisCard({
  number,
  title,
  children,
  className = "",
}: {
  number: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`analysis-card ${className}`.trim()}>
      <div className="analysis-card__heading">
        <span className="analysis-card__number">{number}</span>
        <h2>{title}</h2>
      </div>
      <div className="analysis-card__content">{children}</div>
    </Card>
  );
}
