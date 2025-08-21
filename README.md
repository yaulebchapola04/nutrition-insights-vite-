<<<<<<< HEAD
`--Platform Documentation--`
Problem Statement

Policy critical questions:

1. are there most severe nutrient gaps?
2. Who are the most vulnerable populations?
3. What interventions will have the greatest impact?
4. How can we simulate outcomes before spending limited resources?

DERPIn solves this by turning disparate data into clear, evidence-based guidance.

1. DERPIn Nutrition Intelligence Dashboard

An AI-powered dashboard for predicting nutrient gaps and simulating the impact of interventions, built for the Hackathon Challenge Track 3: Inclusive Nutrition Policies. Transforms complex nutrition data into actionable intelligence, empowering policymakers to combat hidden hunger and malnutrition with precision.

2. Features

- Data Integration: Fetches real-time nutrient adequacy data from AGWAA and FS-COR APIs.

- Spatial Analysis: Displays data at both national and regional levels to identify geographic hotspots of malnutrition.

- AI-Predictions: Uses a TensorFlow.js model to predict nutrient deficiency gaps based on adequacy scores, population group, nutrient type, and region.

- Vulnerability Analysis: Identifies priority demographic groups (Children, Women, Elderly) and critical nutrients.

- Intervention Simulation: Allows users to simulate the effects of different policy interventions (supplementation, fortification, etc.) at various intensity levels.

- Interactive Visualization: Provides clear charts, tables, and summary cards for diverse stakeholders.

- Stakeholder Collaboration Hub: Identify and connect with relevant government agencies, NGOs, and international partners to facilitate action.

3. Data Sources

   Primary Source: AGWAA API
   - Base URL: `https://www.aagwa.org`
   - Endpoint Format: `/{country}/data?p={country}` (e.g., `https://www.aagwa.org/Senegal/data?p=Senegal`)
   - Documentation: [AGWAA API Docs](https://www.aagwa.org/docs/derpin-api.html)

   Secondary Source: FS-COR Platform
   - Base URL : `https://fs-cor.org`
   - Endpoint Format: `/{country}/` (e.g., `https://fs-cor.org/Senegal/`)

   Fallback: Enhanced Mock Data
   - Detailed mock data is used if APIs are unavailable, structured based on DERPIn research insights for Senegal, Ghana, Benin, Uganda, and Malawi with regional breakdowns. This ensures the application is always functional for demo and development purposes.

4. How to Run

   Getting Started

   Prerequisites:
   Node.js (v18 or higher)
   npm or yarn
   1. Install Dependencies:
      npm install
   2. Start the Development Server:
      npm start

   3. (Optional) Start the backend proxy server(to bypass CORS and fetch live data):
      npm run server
   4. Open your browser and navigate to `http://localhost:3000`.

   5. Building for Production:
      npm run build

5. Methodology

Prediction Model - Architecture: A feedforward neural network built with TensorFlow.js. - Input Features: Nutrient adequacy ratio, encoded population group, encoded nutrient type, encoded region. - Output: Predicts a gap score (0-1) and intervention effectiveness score. - Training: The model was pre-trained on synthetic data representing non-linear relationships between adequacy and gaps across different demographics and regions.

Simulation Logic
The `simulateIntervention` function calculates new adequacy scores using:
`newAdequacy = min(1.0, current_adequacy + (intervention_intensity * type_multiplier * predicted_effectiveness))`

Usage

1.  Select a Country: Use the dropdown to choose a DERPIn country.
2.  Select a Region (Optional): Drill down from national to regional data.
3.  Analyze the Dashboard: View summary cards, detailed tables, and charts showing nutrient status.
4.  Navigate to Simulations: Click the "Simulations" button to test interventions.
5.  Run a Simulation:
    - Choose an intervention type (e.g., Supplementation).
    - Adjust the intensity slider.
    - Click "Run Simulation" to see predicted outcomes.
    - The table and charts will update showing new adequacy scores and percentage improvements.
    - Click "Reset" to clear the simulation.

6.  Project Structure
    - `Dashboard.jsx` - Main dashboard with data visualization and analysis
    - `Simulations.jsx` - Intervention simulation interface
    - `api.jsx` - Data service for AGWAA and FS-COR APIs
    - `predictor.jsx` - TensorFlow.js model for predictions and simulations
=======
# nutrition-insights-vite-
Hackathon Challenge Track 3: Inclusive Nutrition Policies -Nutrition  and `Hidden Hunger Insights
>>>>>>> de47d653e72043b1501b6ad7868812671c6764de
