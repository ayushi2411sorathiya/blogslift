
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  BookOpen, 
  Users, 
  Tag, 
  MessageSquare, 
  Coins as CoinsIcon, 
  Settings, 
  Image,
  Bell,
  Brain,
  HelpCircle,
  Mail,
  Sparkles
} from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

type AdminSidebarProps = {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
};

const AdminSidebar: React.FC<AdminSidebarProps> = ({ mobileOpen = false, setMobileOpen = () => {} }) => {
  const { settings } = useSettings();
  const logoUrl = settings?.site?.logo?.light || 'https://placehold.co/200x60/white/000?text=BlogHub';
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: FileText, label: 'Blogs', path: '/admin/blogs' },
    { icon: BookOpen, label: 'Ebooks', path: '/admin/ebooks' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: Tag, label: 'Categories', path: '/admin/categories' },
    { icon: MessageSquare, label: 'Comments', path: '/admin/comments' },
    { icon: Image, label: 'Ads', path: '/admin/ads' },
    { icon: CoinsIcon, label: 'Coins', path: '/admin/coins' },
    { icon: Sparkles, label: 'Festival Theme', path: '/admin/festival-theme' },
    { icon: Brain, label: 'Quiz', path: '/admin/quiz' },
    { icon: Bell, label: 'Notifications', path: '/admin/notifications' },
    { icon: HelpCircle, label: 'FAQ', path: '/admin/faq' },
    { icon: Mail, label: 'Contact Messages', path: '/admin/contact-messages' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  return (
    <>
    <aside className="hidden md:block fixed inset-y-0 left-0 w-64 bg-card shadow-md">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-border flex items-center justify-center">
          <img src={logoUrl} alt="Logo" className="h-8 w-auto" />
        </div>
        
        <nav className="p-2 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item, index) => (
              <li key={index}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center px-4 py-2.5 text-sm rounded-md transition-colors
                    ${isActive 
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                  `}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="p-4 border-t border-border">
          <NavLink to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center">
            <span className="mr-2">←</span> Back to Website
          </NavLink>
        </div>
      </div>
    </aside>

    {/* Mobile drawer */}
    <div className={`fixed inset-0 z-40 md:hidden ${mobileOpen ? '' : 'pointer-events-none'}`}>
      <div 
        className={`fixed inset-0 bg-black/40 transition-opacity ${mobileOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={() => setMobileOpen(false)}
      />
      <aside className={`fixed inset-y-0 left-0 w-64 bg-card shadow-lg transform transition-transform ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <img src={logoUrl} alt="Logo" className="h-8 w-auto" />
          <button className="text-sm" onClick={() => setMobileOpen(false)}>Close</button>
        </div>
        <nav className="p-2">
          <ul className="space-y-1">
            {menuItems.map((item, index) => (
              <li key={index}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                  flex items-center px-4 py-2.5 text-sm rounded-md transition-colors
                  ${isActive 
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                `}
                  onClick={() => setMobileOpen(false)}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="absolute bottom-0 p-4 border-t border-border w-full">
          <NavLink to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center" onClick={() => setMobileOpen(false)}>
            <span className="mr-2">←</span> Back to Website
          </NavLink>
        </div>
      </aside>
    </div>
    </>
  );
};

export default AdminSidebar;
