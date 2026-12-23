import { type Locale, messages } from '@dune/i18n'
import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import './style.css'

function Home({ locale }: { locale: Locale }) {
  const copy = messages[locale]
  const arabic = locale === 'ar'
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = copy.dir
    document.title = `Dune · ${copy.title}`
  }, [locale, copy])
  return (
    <main>
      <header>
        <strong>Dune</strong>
        <Link lang={arabic ? 'en' : 'ar'} to={arabic ? '/en' : '/'}>
          {arabic ? 'English' : 'العربية'}
        </Link>
      </header>
      <section>
        <span>{copy.preview}</span>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
      </section>
    </main>
  )
}
const root = document.getElementById('root')
if (root)
  createRoot(root).render(
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home locale="ar" />} />
        <Route path="/en" element={<Home locale="en" />} />
      </Routes>
    </BrowserRouter>,
  )
