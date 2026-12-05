import { sections } from './sections.js';
import { useAppDispatch, useAppState } from '../state/appState.js';

export function AppNav() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Secciones" className="grid grid-cols-2 gap-1.5 py-3 min-[360px]:grid-cols-4 sm:flex sm:flex-wrap sm:gap-2">
          {sections.map((section) => {
            const isActive = state.activeSection === section.id;
            return (
              <button
                key={section.id}
                id={`nav-${section.id}`}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-10 rounded-lg px-1.5 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 sm:px-4 sm:text-sm ${
                  isActive ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                onClick={() => dispatch({ type: 'setActiveSection', section: section.id })}
              >
                {section.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
