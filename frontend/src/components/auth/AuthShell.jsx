import bac from '../../assets/images/backgrounds/login-background.webp'

export default function AuthShell({ lab, hea, children }) {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-blue p-4">
      <img
        src={bac}
        alt=""
        className="absolute inset-0 h-full w-full object-cover [box-shadow:inset_4px_4px_61px_51px_rgba(0,0,0,0.47)]"
      />
      <div className="pointer-events-none absolute inset-0 bg-red/30 mix-blend-soft-light" />

      <section className="relative flex w-full max-w-[843px] flex-col items-center justify-center rounded-lg border border-white/20 bg-red/20 px-6 py-12 backdrop-blur-md [box-shadow:0px_4px_18px_13px_rgba(0,0,0,0.25)] sm:min-h-[545px]">
        <p className="text-[36px] font-light text-white">{lab}</p>
        <h1 className="mb-6 max-w-[577px] text-center font-josefin text-[40px] leading-[0.85] font-bold tracking-[-3px] text-white sm:text-[60px] sm:tracking-[-5px]">
          {hea}
        </h1>
        {children}
      </section>
    </main>
  )
}
