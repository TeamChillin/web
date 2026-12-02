import Image from 'next/image';

const BUTTON_CLASS =
  'w-32 sm:w-36 md:w-40 lg:w-44 xl:w-48 h-10 sm:h-12 md:h-14 lg:h-15 xl:h-16 bg-[#d9d9d9] rounded-lg flex flex-row items-center justify-start shadow-[5px_5px_10px_#c7c7c7,-5px_-5px_10px_#ffffff] active:shadow-[inset_5px_5px_10px_#c7c7c7,inset_-5px_-5px_10px_#ffffff] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2';

type StoreLink = { href: string; icon?: string; iconAlt?: string; label: string };

export function StoreLinkButton({ href, icon, iconAlt, label }: StoreLink) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={icon ? BUTTON_CLASS : `${BUTTON_CLASS} !justify-center`}>
      {icon && <Image src={icon} className="ml-2 sm:ml-3 md:ml-3 lg:ml-4" alt={iconAlt ?? ''} width={24} height={24} />}
      <p className={`${icon ? 'ml-2 ' : ''}font-paper7 text-xs sm:text-sm md:text-sm lg:text-base`}>{label}</p>
    </a>
  );
}

export function StoreButtons({ appStoreUrl, playStoreUrl }: { appStoreUrl: string; playStoreUrl: string }) {
  return (
    <div className="flex flex-row gap-2 lg:gap-3">
      <StoreLinkButton href={appStoreUrl} icon="/images/apple.png" iconAlt="app store" label="App store" />
      <StoreLinkButton href={playStoreUrl} icon="/images/android.png" iconAlt="play store" label="Google Play" />
    </div>
  );
}
