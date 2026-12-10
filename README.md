# Sky Cast

**A responsive weather forecasting web application.**

[Live Demo](https://shri-ram-n.github.io/Sky-Cast/)

## Overview

Sky Cast is a web-based weather forecasting application that provides real-time weather information and upcoming weather forecasts for cities around the world.

Built using HTML, CSS, JavaScript, and jQuery, the application integrates with the Open-Meteo API to retrieve weather and geographical information. It offers city search, location-based weather detection, detailed weather metrics, and interactive daily and hourly forecasts through a clean and responsive interface.

## Features

- **City Search:** Search for cities worldwide with dynamically generated location suggestions.
- **Current Location:** Retrieve weather information using the browser's Geolocation API.
- **Current Weather:** View current temperature, weather conditions, and descriptive weather icons.
- **Weather Details:** Access feels-like temperature, humidity, and wind speed.
- **Sunrise and Sunset:** View local sunrise and sunset timings.
- **Seven-Day Forecast:** Explore upcoming weather conditions with daily maximum and minimum temperatures.
- **Weather Filtering:** Filter forecasts based on clear, cloudy, rain, snow, and storm conditions.
- **Hourly Forecast:** Select any forecast day to explore detailed hourly weather information.
- **Responsive Design:** Optimized layouts for desktop, tablet, and mobile devices.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic |
| jQuery 3.7.1 | DOM manipulation and AJAX requests |
| Open-Meteo API | Weather and geocoding data |
| Browser Geolocation API | Current location detection |

## Project Structure

```text
Sky-Cast/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## API Integration

Sky Cast uses the Open-Meteo API to retrieve weather information and geographical coordinates.

### 1. Geocoding API

Used to search for cities and retrieve their geographical coordinates.

**Endpoint:**

`https://geocoding-api.open-meteo.com/v1/search`

**Key functionalities:**
- City name search.
- Location suggestions.
- Geographical coordinate retrieval.
- Country and administrative region information.

### 2. Weather Forecast API

Used to retrieve current weather conditions, daily forecasts, and hourly weather information.

**Endpoint:**

`https://api.open-meteo.com/v1/forecast`

**Weather parameters:**
- Current temperature.
- Apparent temperature.
- Relative humidity.
- Weather conditions.
- Wind speed.
- Daily maximum and minimum temperatures.
- Sunrise and sunset.
- Hourly precipitation probability.

Both APIs are used without an API key for this application.

API Documentation: https://open-meteo.com/en/docs

## Getting Started

### Prerequisites

- A modern web browser.
- An active internet connection.
- A code editor (Visual Studio Code recommended).

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/shri-ram-n/Sky-Cast.git
```

**2. Navigate to the project directory**

```bash
cd Sky-Cast
```

**3. Run the application**

Open `index.html` in your browser.

Alternatively, use the Live Server extension in Visual Studio Code to launch the application locally.

**Note:** Browser geolocation requires a secure context, such as HTTPS or localhost, and user permission.

## Application Workflow

1. The user searches for a city or requests their current location.
2. The Geocoding API retrieves the geographical coordinates of the selected city.
3. The Weather Forecast API fetches weather information using the coordinates.
4. JavaScript processes the API response and dynamically updates the interface.
5. The user explores current conditions, daily forecasts, weather filters, and hourly weather details.

## Responsive Design

Sky Cast provides an adaptable interface across different screen sizes.

- Desktop
- Tablet
- Mobile

## Future Enhancements

- Temperature unit conversion (Celsius and Fahrenheit).
- Favorite city management.
- Weather maps and radar visualization.
- Air quality monitoring.
- Weather alerts and notifications.
- Historical weather information.
- Weather trend visualizations.

## License

This project is licensed under the MIT License. See the `LICENSE` file for more information.

---

**Sky Cast — Your daily weather companion.**