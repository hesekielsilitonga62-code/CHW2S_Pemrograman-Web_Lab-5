import Notice from '../components/ui/Notice.jsx'
import useFetch from '../hooks/useFetch.js'
import useTitle from '../hooks/useTitle.js'

export default function AboutUs() {
  useTitle('About Us')
  const { dat, err, bus, retry } = useFetch('/about')

  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-12 md:py-[60px]">
      <h1 className="text-center font-josefin text-[48px] leading-none font-bold md:text-[56px]">
        {dat?.title || 'About Us'}
      </h1>
      <Notice bus={bus} err={err} retry={retry} />
      {dat && (
        <section className="mx-auto mt-8 max-w-[760px] text-center">
          {dat.paragraphs.map((term) => (
            <p key={term} className="mt-5 text-[20px] leading-relaxed font-light first:mt-0">
              {term}
            </p>
          ))}
        </section>
      )}
    </main>
  )
}
