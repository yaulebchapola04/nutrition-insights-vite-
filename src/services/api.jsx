import axios from 'axios';

// Proxy server base URL
const PROXY_API_BASE = 'http://localhost:3001/api';

// DERPIn Challenge countries as specified in documentation
const DERPIN_COUNTRIES = {
  'Senegal': { 
    portal: 'https://www.aagwa.org/Senegal'
  },
  'Ghana': { 
    portal: 'https://www.aagwa.org/Ghana'
  },
  'Benin': { 
    portal: 'https://www.aagwa.org/Benin'
  },
  'Uganda': { 
    portal: 'https://www.aagwa.org/Uganda'
  },
  'Malawi': { 
    portal: 'https://www.aagwa.org/Malawi'
  }
};

// Country regions for spatial analysis
const COUNTRY_REGIONS = {
  'Senegal': ['Dakar', 'Thiès', 'Diourbel', 'Saint-Louis', 'Tambacounda', 'Kaolack', 'Ziguinchor'],
  'Ghana': ['Greater Accra', 'Ashanti', 'Western', 'Eastern', 'Central', 'Volta', 'Brong Ahafo'],
  'Benin': ['Littoral', 'Atlantique', 'Borgou', 'Mono', 'Zou', 'Collines', 'Donga'],
  'Uganda': ['Central', 'Eastern', 'Northern', 'Western'],
  'Malawi': ['Northern', 'Central', 'Southern']
};

// Enhanced error handling class
class APIError extends Error {
  constructor(message, status, endpoint) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.endpoint = endpoint;
  }
}

// Helper functions for DERPIn data processing
const categorizePopulation = (item) => {
  const group = (item.age_group || item.demographic || '').toLowerCase();
  if (group.includes('child') || group.includes('infant') || group.includes('under')) return 'Children';
  if (group.includes('women') || group.includes('female') || group.includes('pregnant')) return 'Women';
  if (group.includes('elderly') || group.includes('older') || group.includes('60+')) return 'Elderly';
  if (group.includes('adolescent') || group.includes('teen')) return 'Adolescents';
  return 'General Population';
};

const calculateDERPInScore = (item) => {
  const adequacy = parseFloat(item.adequacy || item.adequacy_ratio || 0);
  const vulnerability = parseFloat(item.vulnerability_index || 0.5);
  return adequacy * (1 - vulnerability);
};

// Enhanced mock data based on DERPIn research and challenge requirements
const getDERPInMockData = (country) => {
  const mockData = {
    'Senegal': [
      { nutrient: 'Dietary Energy', adequacy: 0.78, group: 'Children', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 22, derpin_score: 0.71, vulnerability_index: 0.3 },
      { nutrient: 'Dietary Energy', adequacy: 0.65, group: 'Children', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 35, derpin_score: 0.58, vulnerability_index: 0.45 },
      { nutrient: 'Iron', adequacy: 0.62, group: 'Children', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 38, derpin_score: 0.55, vulnerability_index: 0.4 },
      { nutrient: 'Iron', adequacy: 0.48, group: 'Children', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 52, derpin_score: 0.42, vulnerability_index: 0.6 },
      { nutrient: 'Vitamin A', adequacy: 0.73, group: 'Children', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 27, derpin_score: 0.68, vulnerability_index: 0.32 },
      { nutrient: 'Vitamin A', adequacy: 0.59, group: 'Children', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 41, derpin_score: 0.52, vulnerability_index: 0.48 },
      { nutrient: 'Zinc', adequacy: 0.68, group: 'Children', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 32, derpin_score: 0.61, vulnerability_index: 0.35 },
      { nutrient: 'Zinc', adequacy: 0.54, group: 'Children', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 46, derpin_score: 0.47, vulnerability_index: 0.52 },
      { nutrient: 'Iron', adequacy: 0.59, group: 'Women', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 41, derpin_score: 0.52, vulnerability_index: 0.45 },
      { nutrient: 'Iron', adequacy: 0.45, group: 'Women', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 55, derpin_score: 0.38, vulnerability_index: 0.65 },
      { nutrient: 'Folate', adequacy: 0.71, group: 'Women', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 29, derpin_score: 0.64, vulnerability_index: 0.35 },
      { nutrient: 'Folate', adequacy: 0.57, group: 'Women', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 43, derpin_score: 0.49, vulnerability_index: 0.5 },
      { nutrient: 'Calcium', adequacy: 0.65, group: 'Elderly', region: 'Dakar', source: 'DERPIn-Mock', deficiency_prevalence: 35, derpin_score: 0.58, vulnerability_index: 0.4 },
      { nutrient: 'Calcium', adequacy: 0.51, group: 'Elderly', region: 'Tambacounda', source: 'DERPIn-Mock', deficiency_prevalence: 49, derpin_score: 0.43, vulnerability_index: 0.55 }
    ],
    'Ghana': [
      { nutrient: 'Dietary Energy', adequacy: 0.85, group: 'Children', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 15, derpin_score: 0.79, vulnerability_index: 0.25 },
      { nutrient: 'Dietary Energy', adequacy: 0.72, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 28, derpin_score: 0.65, vulnerability_index: 0.38 },
      { nutrient: 'Protein', adequacy: 0.88, group: 'Children', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 12, derpin_score: 0.82, vulnerability_index: 0.22 },
      { nutrient: 'Protein', adequacy: 0.75, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 25, derpin_score: 0.68, vulnerability_index: 0.35 },
      { nutrient: 'Iron', adequacy: 0.66, group: 'Children', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 34, derpin_score: 0.59, vulnerability_index: 0.35 },
      { nutrient: 'Iron', adequacy: 0.52, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 48, derpin_score: 0.45, vulnerability_index: 0.5 },
      { nutrient: 'Vitamin A', adequacy: 0.78, group: 'Children', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 22, derpin_score: 0.72, vulnerability_index: 0.28 },
      { nutrient: 'Vitamin A', adequacy: 0.64, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 36, derpin_score: 0.56, vulnerability_index: 0.42 },
      { nutrient: 'Zinc', adequacy: 0.72, group: 'Children', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 28, derpin_score: 0.66, vulnerability_index: 0.3 },
      { nutrient: 'Zinc', adequacy: 0.58, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 42, derpin_score: 0.5, vulnerability_index: 0.45 },
      { nutrient: 'Iron', adequacy: 0.63, group: 'Women', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 37, derpin_score: 0.56, vulnerability_index: 0.4 },
      { nutrient: 'Iron', adequacy: 0.49, group: 'Women', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 51, derpin_score: 0.4, vulnerability_index: 0.55 },
      { nutrient: 'Folate', adequacy: 0.74, group: 'Women', region: 'Greater Accra', source: 'DERPIn-Mock', deficiency_prevalence: 26, derpin_score: 0.67, vulnerability_index: 0.32 },
      { nutrient: 'Folate', adequacy: 0.60, group: 'Women', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 40, derpin_score: 0.52, vulnerability_index: 0.45 }
    ],
    // Similar structure for Benin, Uganda, and Malawi
    'Benin': [
      { nutrient: 'Dietary Energy', adequacy: 0.72, group: 'Children', region: 'Littoral', source: 'DERPIn-Mock', deficiency_prevalence: 28, derpin_score: 0.65, vulnerability_index: 0.35 },
      { nutrient: 'Dietary Energy', adequacy: 0.58, group: 'Children', region: 'Borgou', source: 'DERPIn-Mock', deficiency_prevalence: 42, derpin_score: 0.5, vulnerability_index: 0.5 },
    ],
    'Uganda': [
      { nutrient: 'Dietary Energy', adequacy: 0.76, group: 'Children', region: 'Central', source: 'DERPIn-Mock', deficiency_prevalence: 24, derpin_score: 0.69, vulnerability_index: 0.32 },
      { nutrient: 'Dietary Energy', adequacy: 0.62, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 38, derpin_score: 0.54, vulnerability_index: 0.45 },
    ],
    'Malawi': [
      { nutrient: 'Dietary Energy', adequacy: 0.68, group: 'Children', region: 'Southern', source: 'DERPIn-Mock', deficiency_prevalence: 32, derpin_score: 0.61, vulnerability_index: 0.38 },
      { nutrient: 'Dietary Energy', adequacy: 0.54, group: 'Children', region: 'Northern', source: 'DERPIn-Mock', deficiency_prevalence: 46, derpin_score: 0.46, vulnerability_index: 0.52 },
    ]
  };

  return mockData[country] || [];
};

// Fetch from AGWAA DERPIn API via proxy
const fetchAGWAAData = async (country) => {
  try {
    const response = await axios.get(`${PROXY_API_BASE}/agwaa/${country}`, {
      timeout: 15000
    });

    const rawData = response.data;
    
    if (Array.isArray(rawData)) {
      return rawData.map(item => ({
        nutrient: item.nutrient_name || item.nutrient || 'Unknown',
        adequacy: parseFloat(item.adequacy_ratio || item.adequacy || 0),
        group: item.population_group || item.group || categorizePopulation(item),
        region: item.region || 'National Average',
        source: 'AGWAA-DERPIn',
        country: country,
        year: item.year || '2023',
        deficiency_prevalence: item.deficiency_rate || ((1 - parseFloat(item.adequacy || 0)) * 100),
        derpin_score: item.derpin_score || calculateDERPInScore(item),
        vulnerability_index: item.vulnerability_index || 0.5
      }));
    } else if (rawData.data) {
      return rawData.data.map(item => ({
        nutrient: item.nutrient_name || item.nutrient || 'Unknown',
        adequacy: parseFloat(item.adequacy_ratio || item.adequacy || 0),
        group: item.population_group || item.group || 'General',
        region: item.region || 'National Average',
        source: 'AGWAA-DERPIn',
        country: country,
        year: item.year || '2023',
        deficiency_prevalence: item.deficiency_rate || ((1 - parseFloat(item.adequacy || 0)) * 100),
        derpin_score: item.derpin_score || calculateDERPInScore(item),
        vulnerability_index: item.vulnerability_index || 0.5
      }));
    }
    
    throw new Error('Unexpected AGWAA API response format');
    
  } catch (error) {
    console.error('Failed to fetch AGWAA data via proxy:', error);
    return getDERPInMockData(country);
  }
};

// Fetch from FS-COR Platform via proxy
const fetchFSCORData = async (country) => {
  try {
    const response = await axios.get(`${PROXY_API_BASE}/fscor/${country}`, {
      timeout: 15000
    });

    const rawData = response.data;
    
    if (rawData.nutrition_indicators || rawData.indicators) {
      const indicators = rawData.nutrition_indicators || rawData.indicators;
      return Object.entries(indicators).map(([nutrient, data]) => ({
        nutrient: nutrient.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        adequacy: parseFloat(data.adequacy || data.sufficiency || 0),
        group: data.population_group || 'General',
        region: data.region || 'National Average',
        source: 'FS-COR',
        country: country,
        year: data.year || '2023',
        crisis_level: data.crisis_level || 'stable',
        food_security_score: data.food_security_score || 0.5,
        deficiency_prevalence: data.deficiency_rate || ((1 - parseFloat(data.adequacy || 0)) * 100)
      }));
    }
    
    return [];
    
  } catch (error) {
    console.error('Failed to fetch FS-COR data via proxy:', error);
    return [];
  }
};

// Fetch comprehensive country profile (combines AGWAA + FS-COR data)
const fetchCountryProfile = async (country) => {
  try {
    const [agwaaData, fscorData] = await Promise.allSettled([
      fetchAGWAAData(country),
      fetchFSCORData(country)
    ]);

    const nutritionData = [];
    
    if (agwaaData.status === 'fulfilled') {
      nutritionData.push(...agwaaData.value);
    }
    
    if (fscorData.status === 'fulfilled') {
      fscorData.value.forEach(fscorItem => {
        const existing = nutritionData.find(item => 
          item.nutrient === fscorItem.nutrient && item.group === fscorItem.group && item.region === fscorItem.region
        );
        if (!existing) {
          nutritionData.push(fscorItem);
        } else {
          existing.adequacy = (existing.adequacy + fscorItem.adequacy) / 2;
          existing.source = 'AGWAA+FS-COR';
        }
      });
    }

    if (nutritionData.length === 0) {
      return getDERPInMockData(country);
    }

    return nutritionData;
    
  } catch (error) {
    console.error(`Failed to fetch comprehensive profile for ${country}:`, error);
    return getDERPInMockData(country);
  }
};

// Analyze vulnerability patterns for policy recommendations
const analyzeVulnerabilityPatterns = (data) => {
  const analysis = {
    mostVulnerable: [],
    leastVulnerable: [],
    criticalNutrients: [],
    priorityGroups: [],
    priorityRegions: [],
    interventionRecommendations: []
  };

  // Group vulnerability by region
  const regionVulnerability = data.reduce((acc, item) => {
    if (!acc[item.region]) {
      acc[item.region] = { totalAdequacy: 0, count: 0, vulnerabilitySum: 0 };
    }
    acc[item.region].totalAdequacy += item.adequacy;
    acc[item.region].vulnerabilitySum += item.vulnerability_index || 0.5;
    acc[item.region].count += 1;
    return acc;
  }, {});

  analysis.priorityRegions = Object.entries(regionVulnerability)
    .map(([region, data]) => ({
      region,
      avgAdequacy: data.totalAdequacy / data.count,
      avgVulnerability: data.vulnerabilitySum / data.count,
      riskScore: (1 - (data.totalAdequacy / data.count)) * (data.vulnerabilitySum / data.count)
    }))
    .sort((a, b) => b.riskScore - a.riskScore);

  // Group vulnerability by demographic
  const groupVulnerability = data.reduce((acc, item) => {
    if (!acc[item.group]) {
      acc[item.group] = { totalAdequacy: 0, count: 0, vulnerabilitySum: 0 };
    }
    acc[item.group].totalAdequacy += item.adequacy;
    acc[item.group].vulnerabilitySum += item.vulnerability_index || 0.5;
    acc[item.group].count += 1;
    return acc;
  }, {});

  analysis.priorityGroups = Object.entries(groupVulnerability)
    .map(([group, data]) => ({
      group,
      avgAdequacy: data.totalAdequacy / data.count,
      avgVulnerability: data.vulnerabilitySum / data.count,
      riskScore: (1 - (data.totalAdequacy / data.count)) * (data.vulnerabilitySum / data.count)
    }))
    .sort((a, b) => b.riskScore - a.riskScore);

  const nutrientCounts = data.reduce((acc, item) => {
    if (!acc[item.nutrient]) {
      acc[item.nutrient] = { totalAdequacy: 0, count: 0, groups: new Set(), regions: new Set() };
    }
    acc[item.nutrient].totalAdequacy += item.adequacy;
    acc[item.nutrient].count += 1;
    acc[item.nutrient].groups.add(item.group);
    acc[item.nutrient].regions.add(item.region);
    return acc;
  }, {});

  analysis.criticalNutrients = Object.entries(nutrientCounts)
    .map(([nutrient, data]) => ({
      nutrient,
      avgAdequacy: data.totalAdequacy / data.count,
      affectedGroups: data.groups.size,
      affectedRegions: data.regions.size,
      severity: (1 - (data.totalAdequacy / data.count)) * data.groups.size * data.regions.size
    }))
    .filter(item => item.avgAdequacy < 0.7)
    .sort((a, b) => b.severity - a.severity);

  analysis.interventionRecommendations = generateInterventionRecommendations(analysis);

  return analysis;
};

const generateInterventionRecommendations = (analysis) => {
  const recommendations = [];

  if (analysis.priorityGroups.length > 0 && analysis.priorityRegions.length > 0) {
    const topRiskGroup = analysis.priorityGroups[0];
    const topRiskRegion = analysis.priorityRegions[0];
    
    if (topRiskGroup.riskScore > 0.3) {
      recommendations.push({
        type: 'targeted',
        priority: 'high',
        target: `${topRiskGroup.group} in ${topRiskRegion.region}`,
        intervention: `Targeted supplementation program for ${topRiskGroup.group} in ${topRiskRegion.region}`,
        expectedImpact: 'High',
        timeframe: '6-12 months'
      });
    }
  }

  if (analysis.criticalNutrients.length > 0) {
    const topNutrient = analysis.criticalNutrients[0];
    recommendations.push({
      type: 'universal',
      priority: 'high',
      target: 'General Population',
      intervention: `Food fortification program for ${topNutrient.nutrient}`,
      expectedImpact: 'Medium-High',
      timeframe: '12-24 months'
    });
  }

  return recommendations;
};

// Get available DERPIn countries
const getDERPInCountries = () => Object.keys(DERPIN_COUNTRIES);

// Get regions for a specific country
const getCountryRegions = (country) => COUNTRY_REGIONS[country] || ['National Average'];

// Health check function for DERPIn APIs
const healthCheck = async () => {
  const checks = {
    agwaa: false,
    fscor: false,
    agwaa_docs: false
  };

  try {
    await axios.get(`${PROXY_API_BASE}/health`, { timeout: 5000 });
    checks.agwaa = true;
    checks.fscor = true;
  } catch (error) {
    console.warn('Proxy server health check failed');
  }

  return checks;
};

// Export DERPIn country configurations and utility functions
export { 
  DERPIN_COUNTRIES, 
  COUNTRY_REGIONS,
  APIError,
  fetchCountryProfile,
  analyzeVulnerabilityPatterns,
  getDERPInCountries,
  getCountryRegions,
  healthCheck
};