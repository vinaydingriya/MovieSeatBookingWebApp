import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MenuIcon, SearchIcon, XIcon } from "lucide-react";
import { useAppContext } from "../context/useAppContext";
import useTranslation from "../hooks/useTranslation";
import LanguageSelector from "./LanguageSelector";

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [userName, setUserName] = useState("");

  const navigate = useNavigate();
  const {favoriteMovies} = useAppContext();
  const dropdownRef = useRef(null);
  const { t } = useTranslation();

  // Check login and get user name
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      setIsLoggedIn(true);
      setUserName(JSON.parse(user).name); // set user name
    }
  }, []);

  const redirectToLogin = () => navigate("/auth/login");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setProfileOpen(false);
    navigate("/");
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="fixed top-0 left-0 z-50 w-full flex items-center justify-between px-6 md:px-16 lg:px-36 py-5">
      <Link to="/" className="max-md:flex-1">
        <h1 className="text-5xl font-bold">
          Movie<span className="text-[var(--color-primary)]">House</span>
        </h1>
      </Link>

      {/* Menu Items */}
      <div
        className={`max-md:absolute max-md:top-0 max-md:left-0 max-md:font-medium max-md:text-lg z-50 flex flex-col md:flex-row items-center max-md:justify-center gap-8 min-md:px-8 py-3 max-md:h-screen min-md:rounded-full backdrop-blur bg-black/70 md:bg-white/10 md:border border-gray-300/20 overflow-hidden transition-[width] duration-300 ${
          isOpen ? "max-md:w-full" : "max-md:w-0"
        }`}
      >
        <XIcon
          className="md:hidden absolute top-6 right-6 w-6 h-6 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        />

        <Link onClick={() => {scrollTo(0,0); setIsOpen(false)}} to="/">{t('nav.home')}</Link>
        <Link onClick={() => {scrollTo(0,0); setIsOpen(false)}} to="/movies">{t('nav.movies')}</Link>
        {/* <Link onClick={() => {scrollTo(0,0); setIsOpen(false)}} to="/">Theaters</Link> */}
        <Link onClick={() => {scrollTo(0,0); setIsOpen(false)}} to="/">{t('nav.releases')}</Link>
        {favoriteMovies.length > 0 && <Link onClick={() => {scrollTo(0,0); setIsOpen(false)}} to="/favorite">{t('nav.favorites')}</Link>}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4 relative">
        <SearchIcon className="max-md:hidden w-6 h-6 cursor-pointer" />

        <LanguageSelector />

        {!isLoggedIn ? (
          <button
            onClick={redirectToLogin}
            className="px-4 py-1 sm:px-7 sm:py-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dull)] transition rounded-full font-medium cursor-pointer"
          >
            {t('nav.login')}
          </button>
        ) : (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="px-4 py-1 bg-gray-800 text-white rounded-full font-medium hover:bg-gray-700 flex items-center gap-2"
            >
              {t('nav.hi')} 
              <span className="font-normal text-sm">{userName}</span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white text-black rounded-md shadow-lg py-2 z-50">
                <button
                  onClick={() => navigate("/my-bookings")}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  {t('nav.myBookings')}
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-500"
                >
                  {t('nav.logout')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <MenuIcon
        className="max-md:ml-4 md:hidden w-8 h-8 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      />
    </div>
  );
};

export default NavBar;
