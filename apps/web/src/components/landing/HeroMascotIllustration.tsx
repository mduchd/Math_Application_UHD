import Image from 'next/image';

export function HeroMascotIllustration() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-[-1.5rem] top-24 hidden w-[31rem] select-none min-[1280px]:block"
    >
      <Image
        src="/assets/mascot/owl-pastel.png"
        alt=""
        width={1536}
        height={1024}
        priority
        sizes="(min-width: 1536px) 31rem, 28rem"
        className="h-auto w-full"
      />
    </div>
  );
}
