SafeRoute AI – Project Report

 1. Title
SafeRoute AI: Ultra Smart Safety Navigation System

 2. Introduction
SafeRoute AI is a web-based smart navigation system that helps users find safer routes using simulated traffic, safety analysis, toll estimation, and AI interaction. The system enhances traditional navigation by adding safety intelligence, user control, and real-time-like simulation.

3. Objectives
To provide safe route navigation instead of only fastest routes
To simulate traffic conditions and road safety
To include toll cost estimation and avoidance option
To build an interactive AI assistant for user queries
To improve user experience using voice and map visualization

4.Technologies Used
HTML – Structure of the web page
CSS – Styling and UI design
JavaScript – Core logic and interactivity
Leaflet.js – Map rendering and route visualization
Web APIs:
Geolocation API (user location)
Speech Recognition (voice input)
Speech Synthesis (voice output)

5. System Working (Step-by-Step)
User clicks “Use My Location” → system gets GPS location
User sets destination → system generates route
Route is drawn on map using Leaflet
System simulates:
Traffic (color-based: green, orange, red)
Moving vehicles
Traffic signals
Distance & time are calculated
Toll system calculates:
Toll count
Total cost
If Avoid Toll ON → longer route is generated
Safety score is calculated based on:
Traffic
Night time
Random risk factors
AI assistant answers queries like:
Traffic
Safety

6. Features
📍 Live location tracking
🛣️ Route generation (20–50 km realistic distance)
🚦 Traffic simulation with color coding
🚗 Moving vehicles simulation
🚧 Road events & warnings
💰 Toll calculation system
🚫 Avoid toll option
📍 Nearby places (hospital, petrol pump, etc.)
🎤 Voice assistant
🤖 AI chatbot (route queries)
🌙 Light/Dark/Auto mode

7. Safety System

Safety score is calculated using:

Traffic level
Night time risk
Random environmental risks
Toll stops

Output:

🟢 Safe Route
🟡 Moderate Risk
🔴 High Risk

8. Advantages
User-friendly interface
Smart decision-making (not just shortest route)
Visual representation of traffic
Interactive AI support
Works without external APIs (simulation-based)
 9. Limitations
Uses simulated data (not real-time traffic)
Random destination generation
No real map routing API (like Google Maps)
AI chatbot is keyword-based (not fully intelligent)

 10. Future Enhancements
Integration with Google Maps API
Real-time traffic and crime data
Multiple route comparison (fastest vs safest vs cheapest)
Machine learning-based safety prediction
User login and trip history
Emergency alert system

 11. Conclusion
SafeRoute AI demonstrates how navigation systems can be enhanced with safety intelligence, AI interaction, and smart decision-making features. The project successfully combines mapping, simulation, and user interaction into a single platform.

Developer Details
SAFE ROUTE AI
Ultra Smart Safety Navigation System
Submitted by:Manidipa Samanta , Sriparna Sett
