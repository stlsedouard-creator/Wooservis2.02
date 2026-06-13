import React from 'react';
import { Link } from 'react-router-dom';
import { Bitcoin, Facebook, Twitter, Instagram, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Footer = () => {
  const { t } = useApp();

  const sections = [
    {
      title: t('aboutUs'),
      links: [
        { label: 'À propos de nous', to: '#' }, { label: 'Carrières', to: '#' },
        { label: 'Presse', to: '#' }, { label: 'Blog', to: '#' },
      ],
    },
    {
      title: t('support'),
      links: [
        { label: "Centre d'aide", to: '#' }, { label: 'FAQ', to: '/faq' },
        { label: 'Contactez-nous', to: '#' }, { label: 'Status', to: '#' },
      ],
    },
    {
      title: t('partners'),
      links: [
        { label: 'Pour les marques', to: '#' }, { label: 'Portefeuilles', to: '#' },
        { label: 'API', to: '#' }, { label: 'Investisseurs', to: '#' },
      ],
    },
    {
      title: t('legal'),
      links: [
        { label: 'Politique de confidentialité', to: '#' }, { label: "Conditions d'utilisation", to: '#' },
        { label: 'Confiance & Sécurité', to: '#' }, { label: 'Cookies', to: '#' },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-card/30 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {sections.map((s) => (
            <div key={s.title}>
              <h4 className="font-semibold mb-4 text-foreground">{s.title}</h4>
              <ul className="space-y-2.5">
                {s.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-violet-400 transition-colors">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <div className="w-9 h-9 rounded-xl bg-violet-500 flex items-center justify-center">
              <Bitcoin className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-bold">Wooservis</span>
            <span className="text-sm text-muted-foreground">© 2026 — {t('trusted')}</span>
          </div>
          <div className="flex items-center gap-2">
            {[Facebook, Twitter, Instagram, MessageCircle].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-violet-500/10 hover:text-violet-400 text-muted-foreground transition-colors">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t('poweredBy')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
