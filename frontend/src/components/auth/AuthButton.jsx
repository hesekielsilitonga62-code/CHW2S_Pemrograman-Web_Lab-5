export default function AuthButton({ bus, children }) {
  return (
    <button
      type="submit"
      aria-disabled={bus}
      className="mx-auto mt-4 h-[44px] min-w-[146px] cursor-pointer rounded-lg bg-yellow px-6 text-[21px] text-black transition hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-70"
    >
      {children}
    </button>
  )
}
