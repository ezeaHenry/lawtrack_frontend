import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const DashboardSidebar = ({ role, navigation }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(navigation[0]?.id);

  const navigateTo = (item) => {
    setActive(item.id);
    setOpen(false);
    document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 pt-4 lg:hidden">
        <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm" onClick={() => setOpen(true)} aria-expanded={open} aria-controls={`${role}-dashboard-sidebar`}>
          <Menu className="h-4 w-4" /> Dashboard menu
        </button>
      </div>
      {open && <button aria-label="Close dashboard menu" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside id={`${role}-dashboard-sidebar`} className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-neutral-800 bg-neutral-950 px-5 py-6 text-white shadow-2xl transition-transform duration-200 lg:sticky lg:top-0 lg:z-20 lg:h-[calc(100vh-73px)] lg:shrink-0 lg:translate-x-0 lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">LAWTRACK</span>
          <button type="button" className="rounded-lg p-2 text-neutral-300 hover:bg-neutral-800" onClick={() => setOpen(false)} aria-label="Close dashboard menu"><X className="h-5 w-5" /></button>
        </div>
        <div className="mb-8 hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">LAWTRACK</p>
          <p className="mt-2 text-sm font-semibold capitalize text-white">{role} workspace</p>
          <p className="mt-1 text-xs text-neutral-400">Attendance management</p>
        </div>
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">Workspace</p>
        <nav aria-label={`${role} dashboard sections`} className="space-y-1">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => navigateTo({ id })} aria-current={active === id ? 'location' : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${active === id ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-300 hover:bg-white/10 hover:text-white'}`}>
              <Icon className={`h-[18px] w-[18px] ${active === id ? 'text-neutral-950' : 'text-neutral-400'}`} />
              {label}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-5 bottom-6 rounded-xl border border-white/10 px-4 py-3 text-xs text-neutral-400">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-white" /> Secure academic workspace
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
