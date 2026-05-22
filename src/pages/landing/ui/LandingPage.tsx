import { useNavigate } from 'react-router-dom'
import { useAuth } from '@workos-inc/authkit-react'
import { ShieldCheck, LockKeyhole, ShieldBan, UserRound } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Navigation } from '@/shared/ui/Navigation'
import { useTranslation } from '@/shared/i18n'
import './LandingPage.css'

export function LandingPage() {
  const navigate = useNavigate()
  const { user, signUp } = useAuth()
  const { t } = useTranslation()

  return (
    <>
      <Navigation />
      <div className="landing-page">
      {/* Hero Section */}
      <section className="landing-hero">
        <h1 className="logo-one">{t('pages.landing.hero.logoJa')}</h1>
        <p className="logo-two">{t('pages.landing.hero.logoEn')}</p>
        <p>{t('pages.landing.hero.tagline1')}</p>
        <p>{t('pages.landing.hero.tagline2')}</p>
        <Button
          variant="outline"
          className="hero-cta"
          onClick={() => user ? navigate('/applications') : signUp()}
        >
          {t('pages.landing.hero.cta')}
        </Button>
      </section>

      {/* Core Principles Section */}
      <section className="landing-principles">
        <h2>{t('pages.landing.principles.heading')}</h2>
        <div className="landing-principles-grid">
          <Card className="landing-principle-card">
            <ShieldCheck className="landing-principle-icon" strokeWidth={1.5} />
            <h3 className="landing-principle-title">{t('pages.landing.principles.openSource.title')}</h3>
            <p className="landing-principle-text">{t('pages.landing.principles.openSource.text')}</p>
          </Card>
          <Card className="landing-principle-card">
            <LockKeyhole className="landing-principle-icon" strokeWidth={1.5} />
            <h3 className="landing-principle-title">{t('pages.landing.principles.yourData.title')}</h3>
            <p className="landing-principle-text">{t('pages.landing.principles.yourData.text')}</p>
          </Card>
          <Card className="landing-principle-card">
            <ShieldBan className="landing-principle-icon" strokeWidth={1.5} />
            <h3 className="landing-principle-title">{t('pages.landing.principles.noSpam.title')}</h3>
            <p className="landing-principle-text">{t('pages.landing.principles.noSpam.text')}</p>
          </Card>
          <Card className="landing-principle-card">
            <UserRound className="landing-principle-icon" strokeWidth={1.5} />
            <h3 className="landing-principle-title">{t('pages.landing.principles.forYou.title')}</h3>
            <p className="landing-principle-text">{t('pages.landing.principles.forYou.text')}</p>
          </Card>
        </div>
      </section>

      {/* The Grind Section */}
      <section className="landing-grind">
        <div className="landing-grind-content">
          <h2>{t('pages.landing.grind.problemHeading')}</h2>
          <p className="landing-grind-text">
            {t('pages.landing.grind.problemP1')}
          </p>
          <p className="landing-grind-text">
            {t('pages.landing.grind.problemP2')}
          </p>
          <p className="landing-grind-text">
            {t('pages.landing.grind.problemP3')}
          </p>
          <p className="landing-grind-text">
            {t('pages.landing.grind.problemP4')}
          </p>
        </div>
        <div className="landing-grind-divider" role="presentation" />
        <div className="landing-grind-content">
          <h2>{t('pages.landing.grind.solutionHeading')}</h2>
          <p className="landing-grind-intro">
            {t('pages.landing.grind.solutionIntro')}
          </p>
          <ul className="landing-grind-list">
            <li>{t('pages.landing.grind.solutionLi1')}</li>
            <li>{t('pages.landing.grind.solutionLi2')}</li>
            <li>{t('pages.landing.grind.solutionLi3')}</li>
          </ul>
          <p className="landing-grind-text">
            {t('pages.landing.grind.solutionClosing')}
          </p>
        </div>
      </section>

      {/* Support CTA */}
      <section className="landing-cta">
        <h2>{t('pages.landing.cta.heading')}</h2>
        <p>
          {t('pages.landing.cta.text')}
        </p>
        <Button
          variant="outline"
          onClick={() => window.open('https://buymeacoffee.com/devblobs', '_blank')}
        >
          {t('pages.landing.cta.button')}
        </Button>
      </section>
      </div>
    </>
  )
}
