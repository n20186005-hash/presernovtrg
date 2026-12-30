import { setRequestLocale } from 'next-intl/server';
import { useTranslations, useLocale, useMessages } from 'next-intl';
import { type Locale, localeAlternates, routing } from '@/i18n/routing';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = (routing.locales.includes(locale as Locale) ? locale : routing.defaultLocale) as Locale;
  const messages = (await import(`@/messages/${safeLocale}.json`)).default;

  return {
    title: `${messages.privacy.title} | Prešernov trg`,
    alternates: localeAlternates(safeLocale, '/privacy-policy'),
  };
}

function PrivacyContent() {
  const t = useTranslations('privacy');
  const ht = useTranslations('header');
  const locale = useLocale();
  const messages = useMessages() as any;
  const homeHref = locale === 'sl' ? '/' : `/${locale}`;
  const sections = (messages?.privacy?.sections || []) as Array<{ heading: string; content: string }>;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <a
          href={homeHref}
          className="inline-flex items-center gap-2 text-sm font-medium mb-10 transition-colors"
          style={{ color: 'var(--accent)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          {ht('backToHome')}
        </a>

        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          {t('title')}
        </h1>
        <p className="text-sm mb-10" style={{ color: 'var(--text-muted)' }}>{t('lastUpdated')}</p>
        <div className="w-12 h-0.5 mb-10" style={{ background: 'var(--accent)' }} />

        <div className="space-y-8">
          <p>Viator · {{
  "sl": "Plačana povezava. Ob rezervaciji lahko prejmemo provizijo. Klik vas preusmeri na Viator, ki prejme oznako kampanje in uporablja svoj pravilnik o zasebnosti.",
  "en": "Affiliate link. We may earn a commission if you book. Clicking takes you to Viator, which receives a campaign identifier and applies its own privacy policy.",
  "de": "Werbelink. Bei Buchung erhalten wir möglicherweise eine Provision. Der Klick führt zu Viator und übermittelt eine Kampagnenkennung. Dort gilt die Datenschutzerklärung von Viator.",
  "es": "Enlace de afiliado. Podemos recibir una comisión si reservas. Al pulsar irás a Viator, que recibe un identificador de campaña y aplica su propia política de privacidad.",
  "it": "Link affiliato. Potremmo ricevere una commissione se prenoti. Il clic porta su Viator, che riceve un codice campagna e applica la propria informativa sulla privacy.",
  "zh": "推广链接。预订后本站可能获得佣金。点击将跳转至第三方 Viator，并传递推广活动标识，适用其隐私政策。"
}[locale as Locale]}</p>
          <p>{({"en": "This site does not automatically request weather data. If you follow an external link, the destination’s privacy policy applies.", "zh": "本站不会自动请求天气数据。打开外部链接后，适用目标网站的隐私政策。", "sl": "To spletno mesto ne pridobiva vremenskih podatkov samodejno. Ob obisku zunanje povezave velja pravilnik o zasebnosti ciljnega spletnega mesta.", "de": "Diese Website ruft Wetterdaten nicht automatisch ab. Für externe Links gilt die Datenschutzerklärung der Zielwebsite.", "es": "Este sitio no consulta automáticamente datos meteorológicos. Si sigues un enlace externo, se aplica la política de privacidad del sitio de destino.", "it": "Questo sito non acquisisce automaticamente dati meteorologici. Se segui un link esterno, si applica l’informativa sulla privacy del sito di destinazione."})[locale as "en" | "zh" | "sl" | "de" | "es" | "it"] ?? "To spletno mesto ne pridobiva vremenskih podatkov samodejno. Ob obisku zunanje povezave velja pravilnik o zasebnosti ciljnega spletnega mesta."}</p>
          {sections.map((section, i) => (
            <div key={i}>
              <h2 className="font-display text-xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {section.heading}
              </h2>
              <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {section.content}
              </p>
            </div>
          ))}
          <section id="contact">
            <h2 className="font-display text-xl font-semibold mb-3">{t('contactTitle')}</h2>
            <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{t('contactNote')}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PrivacyContent />;
}
