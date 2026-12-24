import Image from 'next/image';

export function StoreButtons({ app, appStoreUrl, playStoreUrl }: { app: string; appStoreUrl: string; playStoreUrl: string }) {
  return (
    <div className="scene-links">
      <a href={appStoreUrl} target="_blank" rel="noopener noreferrer" aria-label={`${app} App Store에서 받기`}>
        <Image className="apple" src="/images/store/apple.webp" alt="" width={20} height={20} />
        App Store
      </a>
      <a href={playStoreUrl} target="_blank" rel="noopener noreferrer" aria-label={`${app} Google Play에서 받기`}>
        <Image src="/images/store/android.webp" alt="" width={20} height={20} />
        Google Play
      </a>
    </div>
  );
}
