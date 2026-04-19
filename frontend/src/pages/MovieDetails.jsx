import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import BlurCircle from '../components/BlurCircle';
import { Heart, PlayCircleIcon, StarIcon } from 'lucide-react';
import timeFormat from '../lib/timeFormat';
import DateSelect from '../components/DateSelect';
import Loading from '../components/Loading';
import { useAppContext } from '../context/useAppContext';
import toast from 'react-hot-toast';
import useTranslation from '../hooks/useTranslation';

const MovieDetails = () => {
  const {id} = useParams();
  const [show, setShow] = useState(null)
  const { t } = useTranslation();

  const { axios, getToken, user, fetchFavoriteMovies, favoriteMovies, image_base_url } = useAppContext();

  const handleFavorite = async ()=>{
    try {
      if(!user) return toast.error(t('movieDetails.loginToFavorite'));

      const token = localStorage.getItem('token') || getToken()
      if(!token) return toast.error(t('movieDetails.loginToFavorite'))

      const { data } = await axios.post('/api/user/update-favorite', { movieId: id }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if(data?.success){
        await fetchFavoriteMovies()
        toast.success(data.message)
      } else {
        toast.error(data?.message || 'Failed to update favorite')
      }
    } catch (error) {
      console.error('handleFavorite error', error?.response || error)
      toast.error(error?.response?.data?.message || error.message || 'Request failed')
    }
  }

  useEffect(()=>{
    const fetchShow = async ()=>{
      try {
        const { data } = await axios.get(`/api/show/${id}`)
        if (data.success) setShow(data)
      } catch (error) {
        console.log('Failed to fetch show:', error)
      }
    }
    fetchShow()
  }, [id, axios])

  return show ? (
    <div className='px-6 md:px-16 lg:px-40 pt-30 md:pt-50'>
      <div className='flex flex-col md:flex-row gap-8 max-w-6xl mx-auto'>
        <img src={image_base_url + show.movie.poster_path} alt='' className='max-md:mx-auto rounded-xl h-104 max-w-70 object-cover'/>
        <div>
          <BlurCircle top='-100px' left='-100px'/>
          <p className='text-[var(--color-primary)]'>{t('movieDetails.language')}</p>
          <h1 className='text-4xl font-semibold max-w-96 text-balance'>{show.movie.title}</h1>
          <div className='flex items-center gap-2 text-gray-300'>
            <StarIcon className='w-5 h-5 text-[var(--color-primary)] fill-[var(--color-primary)]'/>
            {show.movie.vote_average.toFixed(1)} {t('movieDetails.userRating')}
          </div>

          <p className='text-gray-400 mt-2 text-sm leading-tight max-w-xl'>{show.movie.overview}</p>

          <p>
            {timeFormat(show.movie.runtime)} • {show.movie.genres.map(genre => genre.name).join(", ")} • {show.movie.release_date.split("-")[0]}
          </p>

          <div className='flex items-center flex-wrap gap-4 mt-4'>
            <button className='flex items-center gap-2 px-7 py-3 text-sm bg-gray-800 hover:bg-gray-900 transition rounded-md font-medium cursor-pionter active:scale-95'>
              <PlayCircleIcon className='w-5 h-5'/>
              {t('movieDetails.watchTrailer')}
            </button>
            <a href='#dateSelect' className='px-10 py-3 text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-dull)] transition rounded-md font-medium cursor-pointer active:scale-95'>{t('movieDetails.buyTickets')}</a>
            <button onClick={handleFavorite}  className='bg-gray-700 p-2.5 rounded-full transition cursor-pointer active:scale-95'>
              <Heart className={`w-5 h-5 ${favoriteMovies.find(movie => (movie && (movie._id === id || movie === id))) ? 'fill-[var(--color-primary)] text-[var(--color-primary)]' : ""}`}/>
            </button>
          </div>

        </div>
      </div>

      

    <DateSelect dateTime={show.dateTime} id={id} />

    </div>
  ) : <Loading />
}

export default MovieDetails