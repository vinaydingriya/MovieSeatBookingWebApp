// import React, { useEffect, useState } from 'react'
// import Loading from '../../components/Loading';
// import Title from '../../components/admin/title';
// import { dateFormat } from '../../lib/dateFormat';
// import { useAppContext } from '../../context/useAppContext';

// const ListShows = () => {
  
//   const currency = import.meta.env.VITE_CURRENCY

//   const { adminAxios, getToken } = useAppContext()

//   const [shows, setShows] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const getAllShows = async () =>{
//     try {
//       // adminAxios already attaches tokens and handles refresh; no manual header needed
//       const { data } = await adminAxios.get('/api/admin/all-shows')
//       setShows(Array.isArray(data.shows) ? data.shows : [])
//     } catch (error) {
//       console.error('Failed to fetch shows:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     // fetch only when a token exists
//     const token = getToken()
//     if (token) getAllShows()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [getToken])

//   return !loading ? (
//     <>
//         <Title text1="List" text2="Shows" />
//         <div className='max-w-4xl mt-6 overflow-x-auto'>
//           <table className='w-full border-collapse rounded-md overflow-hidden text-nowrap'>
//             <thead>
//               <tr className='bg-[var(--color-primary)]/20 text-left text-white'>
//                 <th className='p-2 font-medium pl-5'>Movie Name</th>
//                 <th className='p-2 font-medium'>Show Time</th>
//                 <th className='p-2 font-medium'>Total Bookings</th>
//                 <th className='p-2 font-medium'>Earnings</th>
//               </tr>
//             </thead>
//             <tbody className='text-sm font-light'>
//               {shows.map((show, index) => (
//                 <tr key={show?._id ?? index} className='border-b border-[var(--color-primary)]/10 bg-[var(--color-primary)]/5 even:bg-[var(--color-primary)]/10'>
//                   <td className='p-2 min-w-45 pl-5'>{show?.movie?.title || 'Untitled'}</td>
//                   <td className='p-2'>{dateFormat(show?.showDateTime)}</td>
//                   <td className='p-2'>{show?.occupiedSeats ? Object.keys(show.occupiedSeats).length : 0}</td>
//                   <td className='p-2'>{currency} {show?.occupiedSeats ? (Object.keys(show.occupiedSeats).length * (show?.showPrice ?? 0)) : 0}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//     </>
//   ) : <Loading/>
// }

// export default ListShows



import React, { useEffect, useState, useCallback } from 'react'
import Loading from '../../components/Loading'
import Title from '../../components/admin/title'
import { dateFormat } from '../../lib/dateFormat'
import { useAppContext } from '../../context/useAppContext'

const ListShows = () => {
  const currency = import.meta.env.VITE_CURRENCY
  const { adminAxios, getToken } = useAppContext()

  const [shows, setShows] = useState([])
  const [loading, setLoading] = useState(true)

  const getAllShows = useCallback(async () => {
    try {
      const { data } = await adminAxios.get('/api/admin/all-shows')
      setShows(Array.isArray(data.shows) ? data.shows : [])
    } catch (error) {
      console.error('Failed to fetch shows:', error)
    } finally {
      setLoading(false)
    }
  }, [adminAxios])

  useEffect(() => {
    const token = getToken()
    if (!token) return

    getAllShows()
  }, [getAllShows, getToken])

  if (loading) return <Loading />

  return (
    <>
      <Title text1="List" text2="Shows" />
      
      <div className='max-w-4xl mt-6 overflow-x-auto'>
        <table className='w-full border-collapse rounded-md overflow-hidden text-nowrap'>
          <thead>
            <tr className='bg-[var(--color-primary)]/20 text-left text-white'>
              <th className='p-2 font-medium pl-5'>Movie Name</th>
              <th className='p-2 font-medium'>Show Time</th>
              <th className='p-2 font-medium'>Total Bookings</th>
              <th className='p-2 font-medium'>Earnings</th>
            </tr>
          </thead>

          <tbody className='text-sm font-light'>
            {shows.map((show) => {
              const bookingCount = show?.occupiedSeats ? Object.keys(show.occupiedSeats).length : 0
              const earnings = bookingCount * (show?.showPrice ?? 0)

              return (
                <tr
                  key={show?._id}
                  className='border-b border-[var(--color-primary)]/10 bg-[var(--color-primary)]/5 even:bg-[var(--color-primary)]/10'
                >
                  <td className='p-2 min-w-45 pl-5'>{show?.movie?.title || 'Untitled'}</td>
                  <td className='p-2'>{dateFormat(show?.showDateTime)}</td>
                  <td className='p-2'>{bookingCount}</td>
                  <td className='p-2'>
                    {currency} {earnings}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default ListShows
