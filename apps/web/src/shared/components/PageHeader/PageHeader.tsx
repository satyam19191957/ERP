
import type { ReactNode } from "react";

import "./PageHeader.css";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="ui-page-header">
      <div className="ui-page-header-content">
        <h1>{title}</h1>

        {description && (
          <p>{description}</p>
        )}
      </div>

      {actions && (
        <div className="ui-page-header-actions">
          {actions}
        </div>
      )}
    </div>
  );
}

export default PageHeader;