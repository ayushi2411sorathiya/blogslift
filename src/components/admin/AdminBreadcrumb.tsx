
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';

type BreadcrumbItem = {
  name: string;
  href?: string;
};

const AdminBreadcrumb: React.FC = () => {
  const location = useLocation();
  const paths = location.pathname.split('/').filter(Boolean);
  
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: 'Admin', href: '/admin' },
    ];
    
    if (paths.length > 1) {
      // Skip 'admin' which is already in breadcrumbs
      const currentPath = paths[1];
      const formattedName = currentPath.charAt(0).toUpperCase() + currentPath.slice(1);
      breadcrumbs.push({
        name: formattedName,
        href: `/admin/${currentPath}`,
      });
    }
    
    return breadcrumbs;
  };
  
  const breadcrumbs = getBreadcrumbs();
  
  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        <li>
          <Link 
            to="/" 
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        
        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={breadcrumb.name}>
            <li className="flex items-center">
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </li>
            <li>
              {index === breadcrumbs.length - 1 || !breadcrumb.href ? (
                <span className="text-sm font-medium">{breadcrumb.name}</span>
              ) : (
                <Link
                  to={breadcrumb.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {breadcrumb.name}
                </Link>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};

export default AdminBreadcrumb;
