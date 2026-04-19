import React, { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import BlurCircle from '../components/BlurCircle'
import timeFormat from '../lib/timeFormat'
import { dateFormat } from '../lib/dateFormat'
import { useAppContext } from '../context/useAppContext'
import toast from 'react-hot-toast'
import useTranslation from '../hooks/useTranslation'

const MyBookings = () => {
  const currency = import.meta.env.VITE_CURRENCY
  const { t } = useTranslation()

  const { axios, getToken, user, image_base_url } = useAppContext();


  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const getMyBookings = async ()=>{
    try {
      const token = localStorage.getItem('token') || getToken()
      const { data } = await axios.get('/api/user/bookings', { headers: { Authorization: `Bearer ${token}` } })

      if(data?.success){
        setBookings(data.bookings)
      } else {
        setBookings([])
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(()=>{
    if (user) {
      getMyBookings()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // If Stripe redirected back with a session_id, confirm it server-side
  useEffect(() => {
    const url = new URL(window.location.href)
    const sessionId = url.searchParams.get('session_id')
    if (!sessionId) return

    const confirmPayment = async () => {
      try {
        await axios.get(`/api/booking/confirm-session/${sessionId}`)
        await getMyBookings()
      } catch (err) {
        console.error('Confirm payment failed', err)
        toast.error(t('myBookings.confirmFailed'))
      }
    }

    confirmPayment()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePayNow = (paymentLink) => {
    if (paymentLink) {
      window.location.href = paymentLink
    } else {
      toast.error(t('myBookings.paymentUnavailable'))
    }
  }

  // Refresh when the page/tab regains focus to pick up payment status changes
  useEffect(() => {
    const onFocus = () => {
      if (user) getMyBookings()
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  return !isLoading ? (
    <div className='relative px-6 md:px-16 lg:px-40 pt-30 md:pt-40 min-h-[80vh]'>
      <BlurCircle top='100px' left='100px' />
      <div>
        <BlurCircle bottom='0px' left='600px' />
      </div>
      <h1 className='text-lg font-semibold mb-4'>{t('myBookings.title')}</h1>

      {bookings.map((item, index) => {
        const movieTitle = item?.show?.movie?.title || t('myBookings.untitled')
        const moviePoster = (image_base_url || '') + (item?.show?.movie?.poster_path || '')
        const runtime = item?.show?.movie?.runtime ? timeFormat(item.show.movie.runtime) : t('myBookings.notAvailable')
        const showTime = dateFormat(item?.show?.showDateTime)
        const seats = Array.isArray(item?.bookedSeats) ? item.bookedSeats : []
        const amount = item?.amount ?? '-'
        const isPaid = item?.isPaid ?? false
        const paymentLink = item?.paymentLink

        return (
          <div key={item?._id ?? index} className='flex flex-col md:flex-row justify-between bg-[var(--color-primary)]/8 border border-primary/20 rounded-lg mt-4 p-2 max-w-3xl'>
            <div className='flex flex-col md:flex-row'>
              <img src={moviePoster} alt='' className='md:max-w-45 aspect-video h-auto object-cover object-bottom rounded' />
              <div className='flex flex-col p-4'>
                <p className='text-lg font-semibold'>{movieTitle}</p>
                <p className='text-gray-400 text-sm'>{runtime}</p>
                <p className='text-gray-400 text-sm mt-auto'>{showTime}</p>
              </div>
            </div>

            <div className='flex flex-col md:items-end md:text-right justify-between p-4'>
              <div className='flex items-center gap-4'>
                <p className='text-2xl font-semibold mb-3'>{currency}{amount}</p>
                  {isPaid ? (
                    <span className='bg-green-600/80 text-white px-4 py-1.5 mb-3 text-sm rounded-full font-semibold'>{t('myBookings.booked')}</span>
                  ) : (
                    <button
                      onClick={() => handlePayNow(paymentLink)}
                      className='bg-[var(--color-primary)] px-4 py-1.5 mb-3 text-sm rounded-full font-medium cursor-pointer'
                    >
                      {t('myBookings.payNow')}
                    </button>
                  )}
              </div>
              <div className='text-sm'>
                <p><span className='text-gray-400'>{t('myBookings.totalTickets')}</span> {seats.length}</p>
                <p><span className='text-gray-400'>{t('myBookings.seatNumber')}</span> {seats.join(", ")}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  ) : <Loading />
}

export default MyBookings