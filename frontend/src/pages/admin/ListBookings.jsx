// import React, { useEffect, useState } from 'react'
// import Loading from '../../components/Loading';
// import Title from '../../components/admin/title';
// import { dateFormat } from '../../lib/dateFormat';
// import { useAppContext } from '../../context/useAppContext';

// const ListBookings = () => {

//   const currency = import.meta.env.VITE_CURRENCY
  
//   const { adminAxios, getToken, user } = useAppContext()


//   const [bookings, setBookings] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);

//   const getAllBookings = async () => {
//     try {
//       const { data } = await adminAxios.get("/api/admin/all-bookings", {
//         headers: { Authorization: `Bearer ${await getToken()}`}
//       });
//       setBookings(data.bookings)
//     } catch (error) {
//       console.error(error);
//     }
//     setIsLoading(false)
//   };

//   useEffect(() => {
//     if (user){
//       getAllBookings();
//     }
//   }, [user]);

//   return !isLoading ? (
//     <>
//       <Title text1="List" text2="Bookings" />
//       <div className='max-w-4xl mt-6 overflow-x-auto'>
//         <table className='w-full border-collapse rounded-md overflow-hidden text-nowrap'>
//           <thead>
//             <tr className='bg-[var(--color-primary)]/20 text-left text-white'>
//               <th className='p-2 font-medium pl-5'>User Name</th>
//               <th className='p-2 font-medium'>Movie Name</th>
//               <th className='p-2 font-medium'>Show Time</th>
//               <th className='p-2 font-medium'>Seats</th>
//               <th className='p-2 font-medium'>Amount</th>
//             </tr>
//           </thead>
//           <tbody className='text-sm font-light'>
//             {bookings.map((item, index) => {
//               const key = item?._id ?? index
//               const userName = item?.user?.name || item?.user || 'Unknown'
//               const movieTitle = item?.show?.movie?.title || item?.show?.movie || 'Untitled'
//               const showTime = dateFormat(item?.show?.showDateTime)
//               const seats = Array.isArray(item?.bookedSeats)
//                 ? item.bookedSeats.join(', ')
//                 : (item?.bookedSeats && typeof item.bookedSeats === 'object')
//                   ? Object.keys(item.bookedSeats).map(s => item.bookedSeats[s]).join(', ')
//                   : ''
//               const amount = item?.amount ?? '-'

//               return (
//                 <tr key={key} className='border-b border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 even:bg-[var(--color-primary)]/10'>
//                   <td className='p-2 min-w-45 pl-5'>{userName}</td>
//                   <td className='p-2'>{movieTitle}</td>
//                   <td className='p-2'>{showTime}</td>
//                   <td className='p-2'>{seats}</td>
//                   <td className='p-2'>{currency} {amount}</td>
//                 </tr>
//               )
//             })}
//           </tbody>
//         </table>
//       </div>
//     </>
//   ) : <Loading/>
// }

// export default ListBookings


import React, { useEffect, useState, useCallback } from 'react'
import Loading from '../../components/Loading'
import Title from '../../components/admin/title'
import { dateFormat } from '../../lib/dateFormat'
import { useAppContext } from '../../context/useAppContext'

const ListBookings = () => {
  const currencyEnv = import.meta.env.VITE_CURRENCY
  const { adminAxios, getToken, user } = useAppContext()

  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Helper: format amount. If currencyEnv looks like an ISO code (3 uppercase letters)
  // use Intl.NumberFormat, otherwise treat it as a prefix symbol.
  const formatCurrency = (value) => {
    const amount = Number(value) || 0
    const maybeCode = String(currencyEnv || '').trim()
    if (/^[A-Z]{3}$/.test(maybeCode)) {
      try {
        return new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: maybeCode,
          maximumFractionDigits: 2,
        }).format(amount)
      } catch {
        // fallthrough to prefix if Intl fails
      }
    }
    // default: prefix (e.g., "₹ 123.00" or "$ 123.00")
    return `${maybeCode ? maybeCode + ' ' : ''}${amount.toFixed(2)}`
  }

  const getAllBookings = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data } = await adminAxios.get('/api/admin/all-bookings')
      setBookings(Array.isArray(data.bookings) ? data.bookings : [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
    } finally {
      setIsLoading(false)
    }
  }, [adminAxios])

  useEffect(() => {
    const token = getToken()
    if (token && user) {
      getAllBookings()
    } else {
      // If there's no token or user, stop loading and show empty state.
      setIsLoading(false)
    }
    // Note: getToken and user are intentionally included in deps so we re-run when auth changes.
  }, [user, getToken, getAllBookings])

  if (isLoading) return <Loading />

  return (
    <>
      <Title text1="List" text2="Bookings" />

      <div className="max-w-4xl mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-md overflow-hidden text-nowrap">
          <thead>
            <tr className="bg-[var(--color-primary)]/20 text-left text-white">
              <th className="p-2 font-medium pl-5">User Name</th>
              <th className="p-2 font-medium">Movie Name</th>
              <th className="p-2 font-medium">Show Time</th>
              <th className="p-2 font-medium">Seats</th>
              <th className="p-2 font-medium">Amount</th>
            </tr>
          </thead>

          <tbody className="text-sm font-light">
            {bookings.length === 0 ? (
              <tr className="bg-[var(--color-primary)]/5">
                <td className="p-4 pl-5" colSpan={5}>
                  No bookings found.
                </td>
              </tr>
            ) : (
              bookings.map((item, idx) => {
                // User name: support either embedded user object or a plain string ID/name
                const userName =
                  (item?.user && typeof item.user === 'object' && item.user.name) ||
                  (typeof item?.user === 'string' && item.user) ||
                  'Unknown'

                // Movie title: support object or string
                const movieTitle =
                  (item?.show?.movie && item.show.movie.title) ||
                  (typeof item?.show?.movie === 'string' && item.show.movie) ||
                  'Untitled'

                // Show time with safe fallback
                const showTime = item?.show?.showDateTime
                  ? dateFormat(item.show.showDateTime)
                  : '—'

                // Seats: handle both array & object formats safely
                let seats = ''
                if (Array.isArray(item?.bookedSeats)) {
                  seats = item.bookedSeats.join(', ')
                } else if (item?.bookedSeats && typeof item.bookedSeats === 'object') {
                  // If it's an object with seat keys/values, prefer values, else keys
                  const vals = Object.values(item.bookedSeats)
                  seats = vals.length ? vals.join(', ') : Object.keys(item.bookedSeats).join(', ')
                } else {
                  seats = ''
                }

                const amount = item?.amount ?? 0
                const rowKey = item?._id ?? `${userName}-${movieTitle}-${idx}`

                return (
                  <tr
                    key={rowKey}
                    className="border-b border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 even:bg-[var(--color-primary)]/10"
                  >
                    <td className="p-2 min-w-45 pl-5">{userName}</td>
                    <td className="p-2">{movieTitle}</td>
                    <td className="p-2">{showTime}</td>
                    <td className="p-2">{seats}</td>
                    <td className="p-2">{formatCurrency(amount)}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default ListBookings
