import { getLocale } from 'next-intl/server';
const officialForecastUrl = "https://vreme.arso.gov.si/napoved?locationId=15547";

export type CurrentWeather = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  code: number;
  isDay: boolean;
  windKmh: number;
  windDir: number;
  precipitation: number;
  uv: number | null;
};

export type WeatherAlert = {
  event: string;
  description?: string;
};

export type DayForecast = {
  date: string;
  code: number;
  tmax: number;
  tmin: number;
  precipSum: number;
  precipProb: number | null;
  windMax: number;
  uv: number;
};

const forecastCopy = {
  "en": {
    "heading": "Weather in Ljubljana",
    "intro": "Check the official city forecast before visiting the square.",
    "link": "ARSO weather forecast for Ljubljana",
    "privacy": "This site does not automatically request weather data. If you follow an external link, the destination’s privacy policy applies."
  },
  "zh": {
    "heading": "卢布尔雅那天气",
    "intro": "到访广场前可查看官方城区预报。",
    "link": "斯洛文尼亚环境署：卢布尔雅那天气预报",
    "privacy": "本站不会自动请求天气数据。打开外部链接后，适用目标网站的隐私政策。"
  },
  "sl": {
    "heading": "Vreme v Ljubljani",
    "intro": "Pred obiskom trga preverite uradno napoved za mesto.",
    "link": "Napoved ARSO za Ljubljano",
    "privacy": "To spletno mesto ne pridobiva vremenskih podatkov samodejno. Ob obisku zunanje povezave velja pravilnik o zasebnosti ciljnega spletnega mesta."
  },
  "de": {
    "heading": "Wetter in Ljubljana",
    "intro": "Prüfen Sie vor dem Besuch des Platzes die offizielle Vorhersage für die Stadt.",
    "link": "ARSO-Wettervorhersage für Ljubljana",
    "privacy": "Diese Website ruft Wetterdaten nicht automatisch ab. Für externe Links gilt die Datenschutzerklärung der Zielwebsite."
  },
  "es": {
    "heading": "El tiempo en Liubliana",
    "intro": "Consulta el pronóstico oficial de la ciudad antes de visitar la plaza.",
    "link": "Pronóstico de ARSO para Liubliana",
    "privacy": "Este sitio no consulta automáticamente datos meteorológicos. Si sigues un enlace externo, se aplica la política de privacidad del sitio de destino."
  },
  "it": {
    "heading": "Meteo a Lubiana",
    "intro": "Consulta le previsioni ufficiali per la città prima di visitare la piazza.",
    "link": "Previsioni ARSO per Lubiana",
    "privacy": "Questo sito non acquisisce automaticamente dati meteorologici. Se segui un link esterno, si applica l’informativa sulla privacy del sito di destinazione."
  }
};

export default async function WeatherSection() {
  const locale = await getLocale();
  const copy = forecastCopy[locale as keyof typeof forecastCopy] ?? forecastCopy.sl;
  return (
    <section className="section-padding" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">{copy.heading}</h2>
        <p className="mb-4">{copy.intro}</p>
        <ul className="space-y-2">
          <li><a className="underline underline-offset-4" href={officialForecastUrl} rel="noreferrer">{copy.link}</a></li>
        </ul>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>{copy.privacy}</p>
      </div>
    </section>
  );
}
