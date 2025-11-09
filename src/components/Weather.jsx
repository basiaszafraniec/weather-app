import { useEffect, useState } from "react";
import Scene from "./Scene";
import checkIcon from "../assets/check-icon.png";
import pencilIcon from "../assets/pencil-icon.png";
import locationIcon from "../assets/location-icon.png";
import humidityIcon from "../assets/humidity-icon-orange.png";
import windIcon from "../assets/wind-icon-orange.png";
import backgroundMorning from "../assets/background-morning.png";
import backgroundAfternoon from "../assets/background-afternoon.png";
import backgroundEvening from "../assets/background-evening.png";
import backgroundNight from "../assets/background-night.png";


const Weather = () => {
    const [weatherData, setWeatherData] = useState(null);
    const [cityInput, setCityInput] = useState("New York");
    const [isEditing, setIsEditing] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [showMore, setShowMore] = useState(false);
    const [timeOfDay, setTimeOfDay] = useState("morning");
    const [season, setSeason] = useState("summer");

    // text options on the top based on weather
    const generateWeatherMood = (temp, description, windSpeed) => {
        const lowerDesc = description.toLowerCase();

        if (lowerDesc.includes("thunder")) return "⚡ Yikes! Stay inside unless you’re into lightning shows!";
        if (lowerDesc.includes("snow")) return "❄️ It’s snowing! Time for a hot chocolate and cozy socks.";
        if (lowerDesc.includes("rain")) return "☔ Don’t forget your umbrella! Perfect day for soup and naps.";
        if (lowerDesc.includes("cloud")) return "☁️ A bit cloudy, but still cozy outside!";
        if (windSpeed > 10) return "💨 Hold onto your hat, it’s super windy!";
        if (temp > 28) return "🔥 Oh wow! Better find some shade and drink lots of water!";
        if (temp > 20) return "🌞 Perfect day for a walk or ice cream!";
        if (temp > 10) return "🍃 Mild and comfy, grab a light jacket.";
        if (temp > 0) return "🧥 Kinda chilly — hoodie weather for sure.";
        return "🥶 Brrr... it’s freezing! Layer up!";
    };

    // determine season based on hemisphere
    const getSeason = (month, lat) => {
        const isNorth = lat > 0; // northern vs southern hemisphere
        if (isNorth) {
            if ([12, 1, 2].includes(month)) return "winter";
            if ([3, 4, 5].includes(month)) return "spring";
            if ([6, 7, 8].includes(month)) return "summer";
            return "fall";
        } else {
            // flip seasons for southern hemisphere
            if ([12, 1, 2].includes(month)) return "summer";
            if ([3, 4, 5].includes(month)) return "fall";
            if ([6, 7, 8].includes(month)) return "winter";
            return "spring";
        }
    };

    // determine time of day based on local time
    const getTimeOfDay = (hour) => {
        if (hour >= 6 && hour < 12) return "morning";
        if (hour >= 12 && hour < 18) return "afternoon";
        if (hour >= 18 && hour < 21) return "evening";
        return "night";
    };

    // fetch weather by city name from API
    const search = async (city) => {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_WEATHER_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            if (!data.name) return;

            // get local time based on timezone offset
            const localDate = new Date(Date.now() + data.timezone * 1000);
            const localHour = localDate.getUTCHours();
            const month = localDate.getUTCMonth() + 1;

            setTimeOfDay(getTimeOfDay(localHour));
            setSeason(getSeason(month, data.coord.lat));

            setWeatherData({
                city: data.name,
                temperature: Math.floor(data.main.temp),
                description: data.weather[0].description,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                icon: data.weather[0].icon,
                moodText: generateWeatherMood(Math.floor(data.main.temp), data.weather[0].description, data.wind.speed),
            });
        } catch (error) {
            console.error("Error fetching weather data:", error);
        }
    };

    // fetch weather by user coordinates
    const searchByCoords = async (lat, lon) => {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${import.meta.env.VITE_WEATHER_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();

            // get local time and season for location
            const localDate = new Date(Date.now() + data.timezone * 1000);
            const localHour = localDate.getUTCHours();
            const month = localDate.getUTCMonth() + 1;

            setTimeOfDay(getTimeOfDay(localHour));
            setSeason(getSeason(month, data.coord.lat));

            setWeatherData({
                city: data.name,
                temperature: Math.floor(data.main.temp),
                description: data.weather[0].description,
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                icon: data.weather[0].icon,
                moodText: generateWeatherMood(Math.floor(data.main.temp), data.weather[0].description, data.wind.speed),
            });
            setCityInput(data.name);
        } catch (error) {
            console.error("Error fetching weather data:", error);
        }
    };

    // fetch city suggestions from API
    const fetchSuggestions = async (query) => {
        if (!query) {
            setSuggestions([]);
            return;
        }

        try {
            const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${import.meta.env.VITE_WEATHER_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            setSuggestions(data);
        } catch (error) {
            console.error("Error fetching city suggestions:", error);
        }
    };

    // debounce suggestion fetch
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (isEditing) fetchSuggestions(cityInput);
        }, 300);
        return () => clearTimeout(timeout);
    }, [cityInput, isEditing]);

    // initially try geolocation, fallback to New York
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    searchByCoords(position.coords.latitude, position.coords.longitude);
                },
                () => search("New York")
            );
        } else {
            search("New York");
        }
    }, []);

    // background color depending on time of day
    useEffect(() => {
        const body = document.body;
        switch (timeOfDay) {
            case "morning":
                body.style.backgroundColor = "#FFFAE3";
                body.style.backgroundImage = "url(" + backgroundMorning + ")";
                break;
            case "afternoon":
                body.style.backgroundColor = "#FFF1C4";
                body.style.backgroundImage = "url(" + backgroundAfternoon + ")";

                break;
            case "evening":
                body.style.backgroundColor = "#D3E3FF";
                body.style.backgroundImage = "url(" + backgroundEvening + ")";
                break;
            case "night":
                body.style.backgroundColor = "#2C3E50";
                body.style.backgroundImage = "url(" + backgroundNight + ")";
                break;
            default:
                body.style.backgroundColor = "#FFFFFF";
                body.style.backgroundImage = "url(" + backgroundMorning + ")";
        }
    }, [timeOfDay]);

    // main container
    return (

        <div className="main-container">
            {weatherData ? (
                <>
                    <div className="city-search">
                        <input
                            className="city-input"
                            type="text"
                            value={cityInput}
                            readOnly={!isEditing}
                            onClick={() => !isEditing && setIsEditing(true)}
                            onChange={(e) => setCityInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    search(cityInput);
                                    setIsEditing(false);
                                }
                            }}
                        />
                        <button
                            className="edit-btn"
                            onClick={() => {
                                if (navigator.geolocation) {
                                    navigator.geolocation.getCurrentPosition(
                                        (pos) => {
                                            searchByCoords(pos.coords.latitude, pos.coords.longitude);
                                        },
                                        () =>
                                            alert(
                                                "Could not access your location. Please allow location access or type your city manually."
                                            )
                                    );
                                }
                            }}
                        >
                            <img className="icon" src={locationIcon} alt="location icon" />
                        </button>
                        <button
                            className="edit-btn"
                            onClick={() => setIsEditing((prev) => !prev)}
                        >
                            <img
                                className="icon"
                                src={isEditing ? checkIcon : pencilIcon}
                                alt="edit or confirm icon"
                            />
                        </button>

                        {isEditing && suggestions.length > 0 && (
                            <ul className="suggestions-list">
                                {suggestions.map((s, index) => (
                                    <li
                                        key={index}
                                        onClick={() => {
                                            setCityInput(`${s.name}, ${s.country}`);
                                            search(s.name);
                                            setIsEditing(false);
                                            setSuggestions([]);
                                        }}
                                    >
                                        {s.name}
                                        {s.state ? `, ${s.state}` : ""}, {s.country}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <h1 className="top-text">{weatherData.moodText}</h1>

                    <Scene weather={weatherData} time={timeOfDay} season={season} />

                    <div className="icons-under">
                        <h1>
                            <img className="icon bottom-icon" src={humidityIcon} alt="humidity icon" />{" "}
                            {weatherData.humidity}%
                        </h1>
                        <h1>
                            <img className="icon bottom-icon" src={windIcon} alt="wind icon" />{" "}
                            {weatherData.windSpeed} m/s
                        </h1>
                    </div>
                </>
            ) : (
                <p>Loading weather...</p>
            )}
        </div>
    );
};

export default Weather;
