import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Loading from '../components/Loading'
import { ArrowRightIcon, ClockIcon } from 'lucide-react'
import isoTimeFormat from '../lib/isoTimeFormat'
import BlurCircle from '../components/BlurCircle'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/useAppContext'
import { assets } from '../assets/assets'
import useTranslation from '../hooks/useTranslation'

const SeatLayout = () => {

  const groupRows = [["A", "B"], ["C", "D"], ["E", "F"], ["G", "H"], ["I", "J"]]

  const {id, date } = useParams()
  const [selectedSeats, setSelectedSeats] = useState([])
  const [selectedTime, setSelectedTime] = useState(null)
  const [show, setShow] = useState(null)
  const [occupiedSeats, setOccupiedSeats] = useState([])

  const {axios, getToken, user} = useAppContext()
  const { t } = useTranslation()

  const getShow = async ()=>{
    try {
      const { data } = await axios.get(`/api/show/${id}`)
      if(data.success){
        setShow(data)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleSeatClick = (seatId) =>{
    if(!selectedTime) {
      return toast(t('seatLayout.selectTimeFirst'))
    }
    if(!selectedSeats.includes(seatId) && selectedSeats.length > 4){
      return toast(t('seatLayout.maxSeats'))

    }
    if(occupiedSeats.includes(seatId)){
      return toast(t('seatLayout.seatBooked'))
    }
    setSelectedSeats(prev => prev.includes(seatId) ? prev.filter(seat => seat !== seatId) : [...prev, seatId])
  }



  const renderSeats = (row, count = 9) => (
    <div key={row} className='mt-2 w-full'>
      <div className='grid grid-cols-9 gap-2 justify-center'>
        {Array.from({ length: count }, (_, i) => {
          const seatId = `${row}${i + 1}`;
          const isSelected = selectedSeats.includes(seatId)
          const isOccupied = occupiedSeats.includes(seatId)
          const extra = `${isSelected ? 'bg-[var(--color-primary)] text-white' : ''} ${isOccupied ? 'opacity-50' : ''}`.trim()
          return (
            <button
              key={seatId}
              onClick={() => handleSeatClick(seatId)}
              className={`h-8 w-8 rounded border border-[var(--color-primary)]/60 cursor-pointer ${extra}`}
            >
              {seatId}
            </button>
          )
        })}
      </div>
    </div>
  )

  

  const bookTickets = async ()=> {
    try {
      if (!user) return toast.error(t('seatLayout.loginToProceed'))

      if (!selectedTime || !selectedSeats.length) return toast.error(t('seatLayout.selectTimeAndSeats'))

      const token = localStorage.getItem('token') || getToken()
      if (!token) return toast.error(t('seatLayout.loginToProceed'))

      const { data } = await axios.post('/api/booking/create', { showId: selectedTime.showId, selectedSeats }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (data?.success) {
        window.location.href = data.url;
      } else {
        toast.error(data?.message || t('seatLayout.bookingFailed'))
      }
    } catch (error) {
      toast.error(error?.message || t('seatLayout.bookingError'))
    }
  }

  useEffect(()=>{
    getShow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[id])

  useEffect(()=> {
    const fetchOccupied = async () => {
      try {
        if (!selectedTime?.showId) return setOccupiedSeats([])
        const { data } = await axios.get(`/api/booking/seats/${selectedTime.showId}`)
        if (data.success) setOccupiedSeats(Array.isArray(data.occupiedSeats) ? data.occupiedSeats : [])
        else toast.error(data.message)
      } catch (error) {
        console.log('Failed to load occupied seats', error)
      }
    }

    if (selectedTime) fetchOccupied()
  },[selectedTime, axios])

  return show ? (
    <div className='flex flex-col md:flex-row px-6 md:px-16 lg:px-40 py-30 md:pt-50'>
      {/* {Available timings} */}
      <div className='w-60 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-lg py-10 h-max md:sticky md:top-30'>
        <p className='text-lg font-semibold px-6'>{t('seatLayout.availableTimings')}</p>
        <div className='mt-5 space-y-1'>
          {(show?.dateTime?.[date] || []).map((item)=>(
            <div key={String(item.time)} onClick={()=> setSelectedTime(item)} className={`flex items-center gap-2 px-6 py-2 w-max rounded-r-md cursor-pointer transition ${selectedTime?.time === item.time ? "bg-[var(--color-primary)] text-white" : "hover:bg-[var(--color-primary)]/20"}`}>
              <ClockIcon className='w-4 h-4'/>
              <p className='text-sm'>{isoTimeFormat(item.time)}</p>
            </div>
          ))}
        </div>
      </div>
      {/* {Seats layout} */}
      <div className='relative flex-1 flex flex-col items-center max-md:mt-16'>
        <BlurCircle top='-100px' left='-100px'/>
        <BlurCircle bottom='0' right='0'/>
        <h1 className='text-2xl font-semibold mb-4'>{t('seatLayout.selectSeat')}</h1>
        <img src={assets.screenImage} alt='screen' className='w-full max-w-md mb-2'/>
        <p className='text-gray-400 text-sm mb-6'>{t('seatLayout.screenSide')}</p>

        <div className='flex flex-col items-center mt-10 text-xs text-gray-300'>
          <div className='grid grid-cols-2 md:grid-cols-1 gap-8 md:gap-2 mb-6'>
            {groupRows[0].map(row => renderSeats(row))}
          </div>
          <div className='grid grid-cols-2 gap-11'>
          {groupRows.slice(1).map((group, idx) =>(
            <div key={idx}>
              {group.map(row => renderSeats(row))}
            </div>
          ))}
          </div>
        </div>
        
        <button onClick={bookTickets} className='flex items-center gap-1 mt-20 px-10 py-3 text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary)]-dull transition rounded-full font-medium cursor-pointer active:scale-95'>
          {t('seatLayout.proceedToCheckout')}
          <ArrowRightIcon strokeWidth={3} className='w-4 h-4'/>
        </button>

      </div>
      
    </div>
  ) : (
    <Loading/>
  )
}

export default SeatLayout