import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
  FlatList,
  ScrollView,
  Image,
} from "react-native";

// Fetch current weather
const getCurrentWeather = async (city) => {
  const API_KEY = "8f8706666dc996217cde546aed6ade71 ";
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching current weather:", error);
    return null;
  }
};

// Fetch 5-day forecast (one per day, closest to 12:00 PM)
const get5DayForecast = async (city) => {
  const API_KEY = "YOUR_API_KEY_HERE";
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Forecast fetch failed");
    const data = await response.json();

    const forecastMap = {};

    data.list.forEach((item) => {
      const [date, time] = item.dt_txt.split(" ");
      const hour = parseInt(time.split(":")[0]);

      if (
        !forecastMap[date] ||
        Math.abs(hour - 12) <
          Math.abs(
            parseInt(forecastMap[date].dt_txt.split(" ")[1].split(":")[0]) - 12
          )
      ) {
        forecastMap[date] = item;
      }
    });

    const dailyForecast = Object.values(forecastMap)
      .sort((a, b) => new Date(a.dt_txt) - new Date(b.dt_txt))
      .slice(0, 5);

    return dailyForecast;
  } catch (error) {
    console.error("Error fetching forecast:", error);
    return [];
  }
};

export default function App() {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const data = await getCurrentWeather(city);
      if (data) {
        setWeather(data);
        setErrorMessage("");
        const dailyForecast = await get5DayForecast(city);
        setForecast(dailyForecast);
      } else {
        setWeather(null);
        setForecast([]);
        setErrorMessage("City not found or network error");
      }
    };

    fetchData();
  }, [city]);

  const handleSearch = () => {
    if (!city.trim()) {
      setErrorMessage("Please enter a city name");
      return;
    }
    Keyboard.dismiss();
  };

  const renderForecastItem = ({ item }) => {
    const date = new Date(item.dt_txt);
    const day = date.toLocaleDateString("en-US", { weekday: "short" });
    const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;

    return (
      <View style={styles.forecastCard}>
        <Text style={styles.day}>{day}</Text>
        <Image
          source={{ uri: iconUrl }}
          style={{ width: 60, height: 60 }}
        />
        <Text style={styles.forecastTemp}>{Math.round(item.main.temp)}°C</Text>
        <Text style={styles.forecastDesc}>{item.weather[0].description}</Text>
      </View>
    );
  };

  const currentIconUrl = weather
    ? `https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`
    : null;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Weather App</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter city name"
        value={city}
        onChangeText={setCity}
      />
      <TouchableOpacity style={styles.button} onPress={handleSearch}>
        <Text style={styles.buttonText}>Get Weather</Text>
      </TouchableOpacity>

      {errorMessage !== "" && <Text style={styles.error}>{errorMessage}</Text>}

      {/* Current Weather */}
      {weather && (
        <View style={styles.weatherContainer}>
          <Text style={styles.cityName}>{weather.name}</Text>
          {currentIconUrl && (
            <Image source={{ uri: currentIconUrl }} style={styles.weatherIcon} />
          )}
          <Text style={styles.temperature}>{Math.round(weather.main.temp)}°C</Text>
          <Text style={styles.description}>{weather.weather[0].description}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Text style={styles.label}>Humidity</Text>
              <Text style={styles.value}>{weather.main.humidity}%</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.label}>Wind</Text>
              <Text style={styles.value}>{weather.wind.speed} m/s</Text>
            </View>
          </View>
        </View>
      )}

      {/* 5-Day Forecast */}
      {forecast.length > 0 && (
        <View style={styles.forecastContainer}>
          <Text style={styles.forecastTitle}>5-Day Forecast</Text>
          <FlatList
            data={forecast}
            renderItem={renderForecastItem}
            keyExtractor={(item) => item.dt.toString()}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 10 }}
          />
        </View>
      )}
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f6fc",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 25,
    color: "#1e90ff",
  },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    fontSize: 18,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#1e90ff",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  error: {
    color: "red",
    textAlign: "center",
    fontSize: 16,
    marginBottom: 15,
  },
  weatherContainer: {
    marginTop: 30,
    padding: 25,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    alignItems: "center",
  },
  cityName: {
    fontSize: 32,
    fontWeight: "700",
    color: "#333",
    marginBottom: 5,
  },
  weatherIcon: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
  temperature: {
    fontSize: 60,
    fontWeight: "700",
    color: "#1e90ff",
    marginVertical: 10,
  },
  description: {
    fontSize: 22,
    fontStyle: "italic",
    color: "#666",
    marginBottom: 20,
    textTransform: "capitalize",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },
  infoBox: {
    backgroundColor: "#f3f6fa",
    padding: 15,
    borderRadius: 12,
    width: "45%",
    alignItems: "center",
  },
  label: {
    fontSize: 16,
    color: "#888",
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 5,
    color: "#000",
  },
  forecastContainer: {
    marginTop: 30,
    marginBottom: 50,
  },
  forecastTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 15,
    color: "#1e90ff",
    textAlign: "center",
  },
  forecastCard: {
    backgroundColor: "#ffffff",
    padding: 15,
    marginRight: 10,
    borderRadius: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
    width: 120,
  },
  day: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
  },
  forecastTemp: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1e90ff",
    marginBottom: 5,
  },
  forecastDesc: {
    fontSize: 14,
    color: "#666",
    textTransform: "capitalize",
    textAlign: "center",
  },
});
