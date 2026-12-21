/**
 * 应用主布局
 */

import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ErrorBoundary } from '@/components/common';
import { useAlertWatcher } from '@/hooks';
import styles from './Layout.module.css';

export function Layout() {
  const location = useLocation();
  useAlertWatcher();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <div className={styles.layout}>
      <Sidebar mobileOpen={menuOpen} onNavigate={closeMenu} />
      {menuOpen && (
        <div className={styles.menuOverlay} onClick={closeMenu} aria-hidden="true" />
      )}
      <Header menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((open) => !open)} />
      <main className={styles.main}>
        <div className={styles.content}>
          {/* key 按路径复位：某页渲染崩溃后导航到其他页可自动恢复 */}
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
        <footer className={styles.footer}>
          <span>数据来源：</span>
          <a
            href="https://stock-sdk.linkdiary.cn/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Stock SDK
          </a>
          <span className={styles.divider}>|</span>
          <span>仅供学习参考，不构成投资建议</span>
        </footer>
      </main>
    </div>
  );
}
