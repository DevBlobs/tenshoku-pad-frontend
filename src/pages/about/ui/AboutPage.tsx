import { Navigation } from '@/shared/ui/Navigation'
import { useTranslation } from '@/shared/i18n'
import './AboutPage.css'

export function AboutPage() {
  const { t } = useTranslation()

  return (
    <>
      <Navigation />
      <div className="about-page">
        <section className="about-hero">
          <h1>{t('pages.about.title')}</h1>
          <p>{t('pages.about.subtitle')}</p>
        </section>

        <section className="about-content">
          <p>{t('pages.about.p1')}</p>
          <p>{t('pages.about.p2')}</p>
          <p>{t('pages.about.p3')}</p>
          <p>{t('pages.about.p4')}</p>
          <p>{t('pages.about.p5')}</p>
          <p>{t('pages.about.p6')}</p>
          <p>{t('pages.about.p7')}</p>
          <p>{t('pages.about.p8')}</p>
          <p>{t('pages.about.p9')}</p>
          <p>{t('pages.about.p10')}</p>
          <p className="thanks">{t('pages.about.thanks')}</p>
        </section>
      </div>
    </>
  )
}
