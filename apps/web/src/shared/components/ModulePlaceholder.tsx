
import { Construction } from "lucide-react";
import "./ModulePlaceholder.css";

type ModulePlaceholderProps = {
  title: string;
  description: string;
};

function ModulePlaceholder({
  title,
  description,
}: ModulePlaceholderProps) {
  return (
    <section className="module-page">
      <div className="module-page-heading">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="module-placeholder">
        <div className="module-placeholder-icon">
          <Construction size={30} strokeWidth={1.5} />
        </div>

        <h2>Under development</h2>

        <p>
          This module is currently being developed.
        </p>
      </div>
    </section>
  );
}

export default ModulePlaceholder;