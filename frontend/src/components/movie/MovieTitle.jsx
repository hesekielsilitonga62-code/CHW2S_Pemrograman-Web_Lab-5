import Rating from './Rating.jsx'

export default function MovieTitle({ fil, big = 'text-[56px]', rat = 'text-[16px]' }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h1 className={`font-josefin leading-none font-bold ${fil.title.length > 20 ? 'text-[40px]' : big}`}>
        {fil.title}
      </h1>
      <Rating val={fil.rating} cls={rat} />
    </div>
  )
}
