import React from 'react'
import { assets } from '../assets/assets'
import useTranslation from '../hooks/useTranslation'
const Footer = () => {
  const { t } = useTranslation()
  return (
    <footer className="px-6 md:px-16 lg:px-36 mt-40 w-full text-gray-300">
            <div className="flex flex-col md:flex-row justify-between w-full gap-10 border-b border-gray-500 pb-14">
                <div className="md:max-w-96">
                    <h1 className="text-5xl font-bold">Movie<span className="text-[var(--color-primary)]">House</span></h1>

                    <p className="mt-6 text-sm">
                        {t('footer.description')}
                    </p>
                    <div className="flex items-center gap-2 mt-4">
                        <img src={assets.googlePlay} alt="google play" className="h-9 w-auto " />
                        <img src={assets.appStore} alt="app store" className="h-9 w-auto" />
                    </div>
                </div>
                <div className="flex-1 flex items-start md:justify-end gap-20 md:gap-40">
                    <div>
                        <h2 className="font-semibold mb-5">{t('footer.company')}</h2>
                        <ul className="text-sm space-y-2">
                            <li><a href="#">{t('footer.home')}</a></li>
                            <li><a href="#">{t('footer.aboutUs')}</a></li>
                            <li><a href="#">{t('footer.contactUs')}</a></li>
                            <li><a href="#">{t('footer.privacyPolicy')}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="font-semibold mb-5">{t('footer.getInTouch')}</h2>
                        <div className="text-sm space-y-2">
                            <p>+1-234-567-890</p>
                            <p>contact@example.com</p>
                        </div>
                    </div>
                </div>
            </div>
            <p className="pt-4 text-center text-sm pb-5">
                {t('footer.copyright').replace('{year}', new Date().getFullYear())}
            </p>
        </footer>
  )
}

export default Footer