This is a weather dashboard system that uses Vue for design and typescript for coding. The system allows users to input cities into the forecast system via using the city's coordinates, ZIP code, or name of the City itself such as Kaunas Lithuania. Within the forecast system for the page, there is the following defined: City(NAME + COUNTRY)	Weather	Temp (°C)	Humidity	Wind	Pressure	Sunrise/Sunset. The technologies used within are defined as the following: 

Vue 3: UI
TypeScript: program code
Axios: API Calls 
Bulma: UI Styling 
OpenWeather API: Weather data
Vite: Building and development environment


the following are instructions on how to activate this program: 

1) Clone the repository from //add link when cloned

2) install dependencies, open the terminal and type in 'npm install'

3) change the folder to weather-app via 'cd weather-app'

4) go to the file .env.local in the project root and add your OpenWeather API key, if it does not exist create it and add your API key from OpenWeatherAPI and add it in this line:
   VITE_OWM_API_KEY=your_api_key_here

5) run the project with the terminal command 'npm run dev'

6) enter your custom forecast for a new city to run and it will be stored locally and you will see all the information regarding the city :D.  

