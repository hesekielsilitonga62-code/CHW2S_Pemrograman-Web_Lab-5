import sta from '../../assets/images/icons/star.svg'

export default function Rating({ val, cls = '' }) {
  return (
    <div className={`flex items-center gap-2 font-light ${cls}`}>
      <img src={sta} alt="Rating" className="h-[23px] w-[24px]" />
      <span>{val}</span>
    </div>
  )
}
