
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type WorkspaceCardProps = {
  title: string;
  description: string;
  path: string;
  icon: LucideIcon;
};

function WorkspaceCard({
  title,
  description,
  path,
  icon: Icon,
}: WorkspaceCardProps) {
  return (
    <Link to={path} className="workspace-card">
      <div className="workspace-card-icon">
        <Icon size={22} strokeWidth={1.8} />
      </div>

      <div className="workspace-card-content">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <ChevronRight
        size={18}
        className="workspace-card-arrow"
        aria-hidden="true"
      />
    </Link>
  );
}

export default WorkspaceCard;