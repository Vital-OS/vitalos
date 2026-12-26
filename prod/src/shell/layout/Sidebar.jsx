import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Keyboard, Shield, Target, Zap } from "lucide-react";
import {
  NAV_ITEMS,
  STORE_BUILD,
  SUB_NAV,
  flattenMenuItems,
  resolveSidebarSection,
  SIDEBAR_SECTION_META,
} from '@shell/NavigationItems';
import ContextMenuButton from '@vos-shell-ui/ContextMenuButton.jsx';
import { isLocalMode } from "@db";
import { getProductEdition } from '../productEdition.js'

const MENU_APPS = { door: 'Door – 4 P', game: 'Game – Maps & Door' }

function showCoachButton(user, localMode) {
  if (STORE_BUILD) return false
  return Boolean(localMode || user?.uid === '59ole36uNpNwml5H6VDYCXyCME92')
}

function navItemActive(tab, id) {
  if (id === 'fitness') return tab === 'fitness' || tab === 'skills' || tab === 'sixpack'
  if (id === 'home') return tab === 'home' || tab === 'journal'
  return tab === id
}

function SubNavList({ pinned, subNav, subTab, onSubTab }) {
  if (!Array.isArray(subNav) || subNav.length === 0) return null
  return (
    <nav aria-label="Unterbereiche" data-shell-nav="vertical" className={`space-y-1 pb-2 ${!pinned ? 'flex flex-col items-center' : ''}`}>
      {subNav.map(({ id, label, Icon, sub, noDefaultSub }) => {
        const isChildActive = sub?.some((s) => s.id === subTab)
        const isActive = subTab === id || isChildActive
        return (
          <div key={id} className={!pinned ? 'w-full flex flex-col items-center' : undefined}>
            <button type="button" onClick={() => onSubTab?.(id)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`border transition-all duration-200 ${pinned ? 'w-full gap-4 px-5 py-3.5 rounded-2xl' : 'justify-center p-3.5 rounded-2xl'} ${isActive ? 'border-fit-accent/25 bg-white/10 text-fit-ink shadow-xl shadow-black/10 backdrop-blur font-black' : 'border-transparent text-fit-dim hover:border-white/10 hover:bg-white/5 font-bold'} flex items-center`}>
              <Icon size={20} className={isActive ? 'stroke-[3]' : ''} />
              {pinned && <span className="text-sm truncate animate-in fade-in slide-in-from-left-4 duration-500">{label}</span>}
            </button>

            {isActive && pinned && sub?.length > 0 && (
              <div className="mb-1 ml-4 mt-1 space-y-0.5 border-l-2 border-fit-accent/20 pl-3 animate-in fade-in slide-in-from-top-2 duration-300">
                {sub.map(({ id: subId, label: subLabel, Icon: SubIcon }) => {
                  const isSubActive = subTab === subId || (!isChildActive && !noDefaultSub && sub[0].id === subId)
                  return (
                    <button type="button" key={subId} onClick={() => onSubTab?.(subId)}
                      aria-current={isSubActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 rounded-xl border px-4 py-2 text-[11px] font-black uppercase tracking-[0.15em] transition-all ${isSubActive ? 'border-fit-accent/20 bg-fit-accent/12 text-fit-accent backdrop-blur' : 'border-transparent text-fit-dim/60 hover:border-white/10 hover:bg-white/5 hover:text-fit-dim'}`}>
                      <SubIcon size={13} />
                      {subLabel}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export default function Sidebar({ tab, navigate, pinned, setPinned, children, user, subNav, subTab, onSubTab, onKeyboardHelp, edition = 'core' }) {
  const [showRoot, setShowRoot] = useState(false)
  const section = resolveSidebarSection(tab)
  const sectionMeta = section ? SIDEBAR_SECTION_META[section] : null
  const sectionSubNav = section
    ? (subNav?.length ? subNav : SUB_NAV[section])
    : null
  const visibleNavItems = NAV_ITEMS.filter(({ id, hideInSidebar }) => id !== 'hub' && !hideInSidebar)
  const inSection = Boolean(section && sectionSubNav?.length) && !showRoot
  const productEdition = getProductEdition(edition)

  useEffect(() => { setShowRoot(false) }, [tab])

  return (
    <aside className={`hidden lg:flex flex-col alpha-glass fixed left-3 top-6 bottom-6 z-50 overflow-hidden rounded-[2rem] border border-fit-line/70 shadow-2xl shadow-black/20 transition-all duration-500 ease-in-out ${pinned ? 'w-[280px]' : 'w-24'}`}>
      <div className={`flex h-full min-h-0 flex-col p-3.5 ${!pinned ? 'items-center' : ''}`}>

        <div className={`relative mb-4 flex w-full shrink-0 items-center gap-3 ${!pinned ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 shrink-0 rounded-xl bg-fit-accent text-black flex items-center justify-center shadow-xl shadow-fit-accent/30 transition-transform hover:scale-105">
            {edition === 'observe' ? <Eye size={20} /> : edition === 'operate' ? <Target size={20} /> : <Zap size={20} />}
          </div>
          {pinned && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <h2 className="text-lg font-black tracking-tight text-fit-ink">{productEdition.shortName}</h2>
            </div>
          )}
          <button
            onClick={() => setPinned(!pinned)}
            aria-label={pinned ? 'Seitenleiste einklappen' : 'Seitenleiste ausklappen'}
            aria-expanded={pinned}
            className={`absolute top-1 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/8 text-fit-dim shadow-lg backdrop-blur transition-all hover:scale-110 hover:text-fit-accent active:scale-90 ${pinned ? 'right-0' : '-right-1 translate-x-1/2'}`}
          >
            {pinned ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>

        <div className={`scroll-y min-h-0 flex-1 overscroll-contain pr-0.5 ${!pinned ? 'w-full' : ''}`}>
          {inSection ? (
            <div className="animate-in fade-in slide-in-from-right-2 duration-300">
              <div className={`mb-3 flex items-center gap-2 border-b border-fit-line/30 pb-3 ${!pinned ? 'flex-col' : ''}`}>
                <button
                  type="button"
                  onClick={() => setShowRoot(true)}
                  title="Alle Apps"
                  aria-label="Alle Apps"
                  className={`flex items-center rounded-xl border border-transparent text-fit-dim transition-all hover:border-white/10 hover:bg-white/5 hover:text-fit-ink ${pinned ? 'gap-2 px-3 py-2' : 'p-2.5'}`}
                >
                  <ChevronLeft size={16} />
                  {pinned && <span className="text-xs font-bold uppercase tracking-wider">Apps</span>}
                </button>
                {pinned && sectionMeta && (
                  <span className="truncate text-sm font-black text-fit-ink">{sectionMeta.label}</span>
                )}
              </div>
              <SubNavList pinned={pinned} subNav={sectionSubNav} subTab={subTab} onSubTab={onSubTab} />
            </div>
          ) : (
            <nav aria-label="Hauptnavigation" data-shell-nav="vertical" className={`mb-3 flex w-full flex-col gap-1 ${!pinned ? 'items-center' : ''}`}>
              {visibleNavItems.map(({ id, label, Icon, sidebarTab }, index) => {
                const isActive = navItemActive(tab, id)
                const target = sidebarTab || id
                const ItemButton = MENU_APPS[id] ? ContextMenuButton : 'button'
                const menuProps = MENU_APPS[id]
                  ? { menuLabel: MENU_APPS[id], items: flattenMenuItems(SUB_NAV[id]).map((item) => ({ label: item.label, onSelect: () => navigate(id, item.id) })) }
                  : {}
                return (
                  <ItemButton key={id} {...menuProps} onClick={() => navigate(target)} title={`${label} (Alt+${index + 1})`} aria-label={label} aria-current={isActive ? 'page' : undefined} aria-keyshortcuts={`Alt+${index + 1}`}
                    className={`flex items-center rounded-xl border transition-all duration-200 ${pinned ? 'w-full gap-3 px-4 py-2.5' : 'p-2.5'} ${isActive ? 'border-fit-accent/30 bg-fit-accent/14 text-fit-accent shadow-lg shadow-fit-accent/10 backdrop-blur' : 'border-transparent text-fit-dim hover:border-white/10 hover:bg-white/5 hover:text-fit-ink'}`}>
                    <Icon size={16} className={`shrink-0 ${isActive ? 'stroke-[3]' : ''}`} />
                    {pinned && <span className="truncate text-sm font-bold">{label}</span>}
                  </ItemButton>
                )
              })}

              {showCoachButton(user, isLocalMode()) && (
                <button key="coach" type="button" onClick={() => navigate('coach')} title="Coach" aria-label="Coach" aria-current={tab === 'coach' ? 'page' : undefined}
                  className={`flex items-center rounded-xl border transition-all duration-200 ${pinned ? 'w-full gap-3 px-4 py-2.5' : 'p-2.5'} ${tab === 'coach' ? 'border-red-500/30 bg-red-500/16 text-red-200 shadow-lg shadow-red-500/10 backdrop-blur' : 'border-transparent text-fit-dim hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-200'}`}>
                  <Shield size={16} className={`shrink-0 ${tab === 'coach' ? 'stroke-[3]' : ''}`} />
                  {pinned && <span className="truncate text-sm font-bold">Coach</span>}
                </button>
              )}
            </nav>
          )}
        </div>

        <div className={`mt-2 shrink-0 space-y-2.5 border-t border-fit-line/30 pt-3 ${!pinned ? 'w-full flex flex-col items-center overflow-hidden' : ''}`}>
          <button type="button" onClick={onKeyboardHelp} aria-label="Tastaturkurzbefehle" aria-keyshortcuts="?" title="Tastaturkurzbefehle (?)" className="flex min-h-9 items-center justify-center gap-2 rounded-xl px-2 text-sm text-fit-dim">
            <Keyboard size={18} />{pinned ? 'Tastatur' : null}
          </button>
          {pinned ? children : (
            <div className="h-9 w-9 rounded-full border border-white/10 bg-white/6 backdrop-blur" />
          )}
        </div>
      </div>
    </aside>
  );
}
