document.addEventListener('DOMContentLoaded', () => {
    const apiKey = '06273fcd3ae04e9490fe435f63f8c72e'; // User-provided API key
    const city = 'Çorum,TR';
    const dailyForecastUrl = `https://api.weatherbit.io/v2.0/forecast/daily?city=${city}&key=${apiKey}&days=7`;
    const hourlyForecastUrl = `https://api.weatherbit.io/v2.0/forecast/hourly?city=${city}&key=${apiKey}&hours=24`;

    const hourlyContainer = document.getElementById('hourly-data');
    const dailyContainer = document.getElementById('daily-data');
    const weeklyContainer = document.getElementById('weekly-data');

    // Function to create a weather card
    function createWeatherCard(item, type) {
        const card = document.createElement('div');
        card.className = 'weather-card';

        const iconUrl = `https://www.weatherbit.io/static/img/icons/${item.weather.icon}.png`;

        let dateInfo = '';
        if (type === 'hourly') {
            const date = new Date(item.timestamp_local);
            dateInfo = `${date.getHours().toString().padStart(2, '0')}:00`;
        } else { // daily or weekly
            const date = new Date(item.valid_date);
            // For the single "daily" card, just show "Today"
            if (type === 'daily') {
                dateInfo = "Bugün";
            } else {
                dateInfo = date.toLocaleDateString('tr-TR', { weekday: 'long' });
            }
        }

        card.innerHTML = `
            <p><strong>${dateInfo}</strong></p>
            <img src="${iconUrl}" alt="${item.weather.description}">
            <p>${item.weather.description}</p>
            <p>Sıcaklık: ${Math.round(item.temp)}°C</p>
            ${item.max_temp ? `<p>Max: ${Math.round(item.max_temp)}°C</p>` : ''}
            ${item.min_temp ? `<p>Min: ${Math.round(item.min_temp)}°C</p>` : ''}
        `;
        return card;
    }

    // Fetch and display hourly forecast
    fetch(hourlyForecastUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data && data.data) {
                hourlyContainer.innerHTML = ''; // Clear previous content
                data.data.forEach(item => {
                    hourlyContainer.appendChild(createWeatherCard(item, 'hourly'));
                });
            } else {
                 hourlyContainer.innerHTML = 'Saatlik veri alınamadı.';
            }
        })
        .catch(error => {
            console.error('Error fetching hourly forecast:', error);
            hourlyContainer.innerHTML = 'Saatlik hava durumu bilgisi yüklenirken bir hata oluştu.';
        });

    // Fetch and display daily and weekly forecasts
    fetch(dailyForecastUrl)
        .then(response => {
             if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data && data.data) {
                // Daily forecast (today)
                const today = data.data[0];
                if (today) {
                    dailyContainer.innerHTML = ''; // Clear previous content
                    dailyContainer.appendChild(createWeatherCard(today, 'daily'));
                } else {
                    dailyContainer.innerHTML = 'Günlük veri alınamadı.';
                }

                // Weekly forecast
                weeklyContainer.innerHTML = ''; // Clear previous content
                data.data.forEach(item => {
                    weeklyContainer.appendChild(createWeatherCard(item, 'weekly'));
                });
            } else {
                dailyContainer.innerHTML = 'Günlük veri alınamadı.';
                weeklyContainer.innerHTML = 'Haftalık veri alınamadı.';
            }
        })
        .catch(error => {
            console.error('Error fetching daily/weekly forecast:', error);
            dailyContainer.innerHTML = 'Günlük hava durumu bilgisi yüklenirken bir hata oluştu.';
            weeklyContainer.innerHTML = 'Haftalık hava durumu bilgisi yüklenirken bir hata oluştu.';
        });
});
