$(document).ready(function () {
    let GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
    let WEATHER_API = "https://api.open-meteo.com/v1/forecast";
    let searchTimer;
    let latestWeatherData = null;

    function getWeatherInfo(code) {
        let weather = {
            icon: "🌡️",
            description: "Unknown",
            category: "other"
        };

        if (code === 0) {
            weather = { icon: "☀️", description: "Clear Sky", category: "clear" };
        }
        else if (code === 1) {
            weather = { icon: "🌤️", description: "Mainly Clear", category: "clear" };
        }
        else if (code === 2) {
            weather = { icon: "⛅", description: "Partly Cloudy", category: "cloudy" };
        }
        else if (code === 3 || code === 45 || code === 48) {
            weather = { icon: "☁️", description: "Cloudy", category: "cloudy" };
        }
        else if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) {
            weather = { icon: "🌧️", description: "Rain", category: "rain" };
        }
        else if ([71,73,75,77,85,86].includes(code)) {
            weather = { icon: "❄️", description: "Snow", category: "snow" };
        }
        else if ([95,96,99].includes(code)) {
            weather = { icon: "⛈️", description: "Thunderstorm", category: "storm" };
        }

        return weather;
    }


    function showStatus(message,type = "") {
        $("#status").removeClass("error");
        if (type === "error") {
            $("#status").addClass("error");
        }
        $("#status").text(message);
    }


    function searchCity(city) {
        city = city.trim();
        if (city.length < 2) {
            $("#suggestions").empty();
            return;
        }

        $.ajax({
            url: GEOCODING_API,
            method: "GET",
            dataType: "json",
            data: {
                name: city,
                count: 5,
                language: "en",
                format: "json"
            },

            success: function (response) {
                $("#suggestions").empty();

                if (!response.results || response.results.length === 0) {
                    $("#suggestions").append($("<div>").addClass("suggestion-item").text("No cities found"));
                    return;
                }

                $("#suggestions").data("locations",response.results);

                $.each(response.results, (idx, location) => {
                    let suggestion = $("<div>").addClass("suggestion-item").attr("data-index",idx);
                    let cityName = $("<strong>").text(location.name);
                    let cityDetails = $("<span>").text([location.admin1,location.country].filter(Boolean).join(", "));

                    suggestion.append(cityName,cityDetails);
                    $("#suggestions").append(suggestion);

                });

            },

            error: function () {
                showStatus("Unable to search for cities.", "error");
            }

        });

    }

    function loadCityByName(city) {
        city = city.trim();

        if (city.length < 2) {
            showStatus("Please enter a valid city name.", "error");
            return;
        }
        showStatus("Fetching weather for "+city+"...");
        $.ajax({
            url: GEOCODING_API,
            method: "GET",
            dataType: "json",
            data: {
                name: city,
                count: 10,
                language: "en",
                format: "json"
            },

            success: function(response) {
                if (!response.results || response.results.length === 0) {
                    showStatus("City not found. Try another city.", "error");
                    return;
                }

                let location = response.results.find(item =>item.name.toLowerCase() === city.toLowerCase());

                if (!location) {
                    location = response.results[0];
                }

                $("#cityInput").val(location.name);
                $("#suggestions").empty();

                getWeather(location.latitude,location.longitude,location.name,location.country || "");
            },

            error: function() {
                showStatus("Unable to search for this city.", "error");
            }
        });
    }

    $("#cityInput").on("input", function () {
        let city = $(this).val();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            searchCity(city);
        }, 400);

    });


    $("#searchBtn").on("click", function() {
        let city = $("#cityInput").val();
        loadCityByName(city);
    });

    $("#cityInput").on("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            loadCityByName($(this).val());
        }
    });

    $("#suggestions").on("click",".suggestion-item", function () {
        let idx = $(this).attr("data-index");
        let locations = $("#suggestions").data("locations");
        if (idx === undefined || !locations) {
            return;
        }
        let location = locations[idx];
        if (!location) {
            return;
        }
        $("#cityInput").val(location.name);
        $("#suggestions").empty();
        getWeather(location.latitude,location.longitude,location.name,location.country || "");

    });


    function getWeather(latitude,longitude,city,country) {
        showStatus("Fetching weather information...");
        $("#weatherSection").addClass("hidden");

        $.ajax({
            url: WEATHER_API,
            method: "GET",
            dataType: "json",
            data: {
                latitude: latitude,
                longitude: longitude,
                current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
                daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
                hourly: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m",
                timezone: "auto",
                forecast_days: 7,
                wind_speed_unit: "kmh"
            },

            success: function (response) {
                if (!response.current || !response.daily || !response.hourly) {
                    showStatus("Invalid weather data received.", "error");
                    return;
                }
                latestWeatherData = response;
                showStatus("");
                $("#weatherSection").removeClass("hidden");
                renderCurrentWeather(response,city,country);
                renderForecast(response.daily);
            },

            error: function () {
                showStatus("Unable to fetch weather data. Please try again.", "error");
            }

        });
    }


    function renderCurrentWeather(data,city,country) {
        let current = data.current;
        let weather = getWeatherInfo(current.weather_code);

        $("#cityName").text(city);
        $("#countryName").text(country || "Location");

        let today = new Date();

        $("#currentDate").text(
            today.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        );

        $("#temperature").text(Math.round(current.temperature_2m));
        $("#weatherIcon").text(weather.icon);
        $("#weatherDescription").text(weather.description);

        $("#feelsLike").text(Math.round(current.apparent_temperature) + "°C");
        $("#humidity").text(current.relative_humidity_2m + "%");
        $("#windSpeed").text(current.wind_speed_10m + " km/h");

        $("#sunrise").text(formatTime(data.daily.sunrise[0]));
        $("#sunset").text(formatTime(data.daily.sunset[0]));

    }


    function formatTime(dateTime) {
        if (!dateTime) {
            return "--:--";
        }

        let date = new Date(dateTime);
        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

    }


    function renderForecast(daily) {
        let forecastContainer = $("#forecastContainer");
        forecastContainer.empty();
        $.each(daily.time, (idx,date) => {
            let weather = getWeatherInfo(daily.weather_code[idx]);
            let forecastDate = new Date(date + "T00:00:00");
            let dayName = forecastDate.toLocaleDateString("en-IN", { weekday: "short" });
            let dayLabel = dayName;
            if (idx === 0) dayLabel = "Today";
            let maxTemp = Math.round(daily.temperature_2m_max[idx]);
            let minTemp = Math.round(daily.temperature_2m_min[idx]);
            let card = $("<div>").addClass("forecast-card").attr("data-condition", weather.category).attr("data-date", date);
            let day = $("<div>").addClass("day").text(dayLabel);
            let icon = $("<div>").addClass("icon").text(weather.icon);
            let description = $("<div>").addClass("description").text(weather.description);
            let temperatures = $("<div>").addClass("temperatures");
            let max = $("<span>").addClass("max").text(maxTemp + "°");
            let min = $("<span>").addClass("min").text(minTemp + "°");
            temperatures.append(max,min);
            card.append(day,icon,description,temperatures);
            forecastContainer.append(card);
        });

        createForecastFilters();
    }


    function createForecastFilters() {
        let section = $(".forecast-section");
        section.find(".forecast-filters").remove();
        let filters = [
            { label: "All", value: "all" },
            { label: "Clear", value: "clear" },
            { label: "Cloudy", value: "cloudy" },
            { label: "Rain", value: "rain" },
            { label: "Snow", value: "snow" },
            { label: "Storm", value: "storm" }
        ];

        let filterContainer = $("<div>").addClass("forecast-filters");
        $.each(filters,(index,filter) => {
            let button = $("<button>").addClass("filter-btn").attr("data-filter",filter.value).text(filter.label);
            if (index === 0) {
                button.addClass("active");
            }
            filterContainer.append(button);

        });
        section.find(".forecast-container").before(filterContainer);
    }

    $(".forecast-section").on("click", ".filter-btn", function () {
        let selectedFilter = $(this).attr("data-filter");
        let section = $(this).closest(".forecast-section");
        let forecastContainer = section.find("#forecastContainer");
        let cards = forecastContainer.find(".forecast-card");
        section.find(".filter-btn").removeClass("active");
        $(this).addClass("active");
        forecastContainer.find(".no-data").remove();
        cards.hide();
        if (selectedFilter === "all") {
            cards.show();
        }
        else {
            cards.each(function () {
                let condition = $(this).attr("data-condition");
                if (condition === selectedFilter) {
                    $(this).show();
                }
            });
        }

        if (cards.filter(":visible").length === 0) {
            let message = $("<div>").addClass("no-data").text("No data available for this filter.");
            forecastContainer.append(message);
        }

    });


    $("#locationBtn").on("click", () => {
        if (!navigator.geolocation) {
            showStatus("Geolocation is not supported by your browser.", "error");
            return;
        }
        showStatus("Getting your current location...");
        navigator.geolocation.getCurrentPosition(
            function (position) {
                let latitude = position.coords.latitude;
                let longitude = position.coords.longitude;
                $("#cityInput").val("");
                $("#suggestions").empty();
                getWeather(latitude,longitude,"Your Location","");
            },

            function (error) {
                let message = "Unable to retrieve your location.";
                if (error.code === 1) {
                    message = "Location permission was denied.";
                }
                else if (error.code === 2) {
                    message = "Your location is unavailable.";
                }
                else if (error.code === 3) {
                    message = "Location request timed out.";
                }
                showStatus(message, "error");

            }

        );

    });


    $(document).on("click", function (event) {
        if (!$(event.target).closest(".search-section").length) {
            $("#suggestions").empty();
        }

    });

    function renderHourlyForecast(selectedDate) {
        if (!latestWeatherData || !latestWeatherData.hourly) {
            return;
        }

        let hourly = latestWeatherData.hourly;
        let container = $("#hourlyContainer");
        container.empty();
        let city = $("#cityName").text();
        $("#modalCity").text(city);
        let dateObject = new Date(selectedDate + "T00:00:00");
        $("#modalDate").text(
            dateObject.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            })
        );

        let selectedHours = [];
        $.each(hourly.time, function(index, time) {
            if (time.startsWith(selectedDate)) {
                selectedHours.push(index);
            }

        });

        if (selectedHours.length === 0) {
            container.append($("<p>").addClass("no-data").text("Hourly forecast is unavailable."));
            return;
        }

        $.each(selectedHours, function(_, index) {
            let weather = getWeatherInfo(hourly.weather_code[index]);
            let time = new Date(hourly.time[index]);

            let formattedTime = time.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            });

            let temperature = Math.round(hourly.temperature_2m[index]);
            let humidity = hourly.relative_humidity_2m[index];
            let wind = hourly.wind_speed_10m[index];
            let rain = hourly.precipitation_probability[index];
            let feelsLike = Math.round(hourly.apparent_temperature[index]);
            let card = $("<div>").addClass("hourly-card");
            card.append($("<div>").addClass("hour-time").text(formattedTime),
                $("<div>").addClass("hour-icon").text(weather.icon),
                $("<div>").addClass("hour-temp").text(temperature + "°C"),
                $("<div>").addClass("hour-description").text(weather.description),
                $("<div>").addClass("hour-extra").append($("<span>").text("Feels like: " + feelsLike + "°C"),$("<span>").text("Humidity: " + humidity + "%"),$("<span>").text("Wind: " + wind + " km/h"),$("<span>").text("Rain: " + (rain ?? "--") + "%"))
            );
            container.append(card);

        });
        $("#hourlyModal").removeClass("hidden");
    }

    $("#forecastContainer").on("click", ".forecast-card", function() {
        let selectedDate = $(this).attr("data-date");
        renderHourlyForecast(selectedDate);

    });

    $("#closeModal").on("click", function() {
        $("#hourlyModal").addClass("hidden");
    });

    $("#hourlyModal").on("click", function(event) {
        if (event.target === this) {
            $(this).addClass("hidden");
        }
    });

    $(document).on("keydown", function(event) {
        if (event.key === "Escape") {
            $("#hourlyModal").addClass("hidden");
        }
    });

    getWeather(13.0827, 80.2707, "Chennai", "India");
});