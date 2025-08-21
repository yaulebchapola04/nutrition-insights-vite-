import { useEffect, useState, useCallback } from 'react';
import { analyzeVulnerabilityPatterns, fetchCountryProfile, APIError, getCountryRegions } from '../services/api.jsx';
import { initModel, predictGap } from '../models/predictor';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Link } from 'react-router-dom';
import StakeholderHub from './StakeholderHub.jsx';
import { generateNutritionReport } from '../utils/reportGenerator'; 

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [country, setCountry] = useState('Senegal');
  const [region, setRegion] = useState('All Regions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelReady, setModelReady] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('adequacy');
  const [vulnerabilityAnalysis, setVulnerabilityAnalysis] = useState(null);
  const [apiStatus, setApiStatus] = useState({ agwaa: false, fscor: false });
  const [generatingReport, setGeneratingReport] = useState(false); // State for report generation

  // DERPIn Challenge countries
  const countries = ['Senegal', 'Ghana', 'Benin', 'Uganda', 'Malawi'];

  // Initialize the ML model
  useEffect(() => {
    const initializeModel = async () => {
      try {
        await initModel();
        setModelReady(true);
        console.log('ML Model initialized successfully');
      } catch (error) {
        console.error('Failed to initialize ML model:', error);
        setError('Failed to initialize prediction model');
      }
    };
    initializeModel();
  }, []);

  // Load nutrition data with vulnerability analysis
  const loadData = useCallback(async () => {
    if (!country) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Fetch comprehensive country profile (AGWAA + FS-COR)
      const result = await fetchCountryProfile(country);
      setData(result || []);
      
      if (result && result.length > 0) {
        // Perform vulnerability analysis for policy recommendations
        const analysis = analyzeVulnerabilityPatterns(result);
        setVulnerabilityAnalysis(analysis);
        
        // Update API status based on data sources
        const sources = [...new Set(result.map(item => item.source))];
        setApiStatus({
          agwaa: sources.some(s => s.includes('AGWAA')),
          fscor: sources.some(s => s.includes('FS-COR'))
        });
      } else {
        setError('No DERPIn data available for this country');
        setVulnerabilityAnalysis(null);
      }
    } catch (error) {
      console.error('Failed to load DERPIn nutrition data:', error);
      if (error instanceof APIError) {
        setError(`API Error (${error.status}): ${error.message}`);
      } else {
        setError('Failed to load DERPIn nutrition data. Please try again.');
      }
      setVulnerabilityAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, [country]);

  // Load data when country changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filter data by region
  const filteredData = region === 'All Regions' 
    ? data 
    : data.filter(item => item.region === region);

  // Prepare data for pie chart (group by nutrient groups)
  const groupData = filteredData.reduce((acc, item) => {
    const existingGroup = acc.find(group => group.name === item.group);
    if (existingGroup) {
      existingGroup.value += item.adequacy;
      existingGroup.count += 1;
    } else {
      acc.push({ 
        name: item.group, 
        value: item.adequacy,
        count: 1
      });
    }
    return acc;
  }, []).map(group => ({
    ...group,
    value: group.value / group.count // Average adequacy for the group
  }));

  // Color schemes
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1'];

  // Get prediction for a nutrient
  const getPrediction = (adequacy, group, nutrient) => {
    if (!modelReady) return 'Model loading...';
    try {
      return (predictGap(adequacy, group, nutrient) * 100).toFixed(1) + '%';
    } catch (error) {
      return 'N/A';
    }
  };

  // Get status badge class based on adequacy
  const getStatusBadge = (adequacy) => {
    if (adequacy >= 0.8) return 'bg-success';
    if (adequacy >= 0.6) return 'bg-warning';
    return 'bg-danger';
  };

  // Get status text
  const getStatusText = (adequacy) => {
    if (adequacy >= 0.8) return 'Good';
    if (adequacy >= 0.6) return 'Moderate';
    return 'Poor';
  };

  // Handle report generation
  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      await generateNutritionReport(country, region, filteredData, vulnerabilityAnalysis);
    } catch (error) {
      console.error('Failed to generate report:', error);
      setError('Failed to generate report. Please try again.');
    } finally {
      setGeneratingReport(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="text-primary mb-0">
              <i className="fas fa-chart-bar me-2"></i>
              DERPIn Nutrition Dashboard
            </h2>
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center gap-2">
                <span className={`badge ${apiStatus.agwaa ? 'bg-success' : 'bg-secondary'}`}>
                  AGWAA {apiStatus.agwaa ? 'Connected' : 'Online'}
                </span>
                <span className={`badge ${apiStatus.fscor ? 'bg-success' : 'bg-secondary'}`}>
                  FS-COR {apiStatus.fscor ? 'Connected' : 'Online'}
                </span>
              </div>
              <div>
                <label htmlFor="countrySelect" className="form-label mb-0 me-2">
                  <strong>Country:</strong>
                </label>
                <select 
                  id="countrySelect"
                  className="form-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={loading}
                >
                  {countries.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="regionSelect" className="form-label mb-0 me-2">
                  <strong>Region:</strong>
                </label>
                <select
                  id="regionSelect"
                  className="form-select"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  disabled={loading}
                >
                  <option value="All Regions">All Regions (National)</option>
                  {getCountryRegions(country)?.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <button 
                className="btn btn-outline-primary" 
                onClick={loadData}
                disabled={loading}
              >
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sync'} me-2`}></i>
                Refresh
              </button>
              <button 
                className="btn btn-success"
                onClick={handleGenerateReport}
                disabled={loading || filteredData.length === 0 || generatingReport}
              >
                <i className={`fas ${generatingReport ? 'fa-spinner fa-spin' : 'fa-file-pdf'} me-2`}></i>
                {generatingReport ? 'Generating...' : 'Generate Report'}
              </button>
              <Link to="/simulations" className="btn btn-primary">
                <i className="fas fa-flask me-2"></i>
                Simulations
              </Link>
            </div>
          </div>
          <p className="text-muted mt-2">
            {region === 'All Regions' 
              ? `Showing national data for ${country}`
              : `Showing data for ${region} region in ${country}`
            }
          </p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading DERPIn nutrition data for {country}...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="alert alert-warning alert-dismissible fade show" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError(null)}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && filteredData.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="row g-4 mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Total Nutrients</h6>
                      <h3 className="mb-0">{filteredData.length}</h3>
                    </div>
                    <i className="fas fa-list-ul fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card bg-success text-white h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Good Status</h6>
                      <h3 className="mb-0">{filteredData.filter(item => item.adequacy >= 0.8).length}</h3>
                    </div>
                    <i className="fas fa-check-circle fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card bg-warning text-white h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Moderate Risk</h6>
                      <h3 className="mb-0">{filteredData.filter(item => item.adequacy >= 0.6 && item.adequacy < 0.8).length}</h3>
                    </div>
                    <i className="fas fa-exclamation-triangle fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="card bg-danger text-white h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Poor Status</h6>
                      <h3 className="mb-0">{filteredData.filter(item => item.adequacy < 0.6).length}</h3>
                    </div>
                    <i className="fas fa-times-circle fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Regional Analysis */}
          {vulnerabilityAnalysis?.priorityRegions && vulnerabilityAnalysis.priorityRegions.length > 0 && region === 'All Regions' && (
            <div className="card mb-4">
              <div className="card-header bg-info text-white">
                <h5 className="card-title mb-0">
                  <i className="fas fa-map-marker-alt me-2"></i>
                  Regional Vulnerability Analysis
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {vulnerabilityAnalysis.priorityRegions.slice(0, 3).map((regionData, idx) => (
                    <div key={idx} className="col-md-4">
                      <div className="d-flex justify-content-between align-items-center p-3 border rounded">
                        <div>
                          <strong>{regionData.region}</strong>
                          <div className="small text-muted">
                            Avg Adequacy: {(regionData.avgAdequacy * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="text-end">
                          <span className={`badge ${regionData.riskScore > 0.4 ? 'bg-danger' : regionData.riskScore > 0.2 ? 'bg-warning' : 'bg-success'}`}>
                            Risk: {(regionData.riskScore * 100).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Detailed Nutrients Table */}
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="fas fa-table me-2"></i>
                Nutrient Adequacy Details
              </h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>Nutrient</th>
                      <th>Group</th>
                      <th>Region</th>
                      <th>Adequacy</th>
                      <th>Status</th>
                      <th>Gap Prediction</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>{item.nutrient}</strong>
                        </td>
                        <td>
                          <span className="badge bg-secondary">{item.group}</span>
                        </td>
                        <td>
                          <small className="text-muted">{item.region}</small>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="progress me-2" style={{ width: '100px', height: '8px' }}>
                              <div 
                                className={`progress-bar ${getStatusBadge(item.adequacy)}`}
                                style={{ width: `${item.adequacy * 100}%` }}
                              ></div>
                            </div>
                            <span>{(item.adequacy * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(item.adequacy)}`}>
                            {getStatusText(item.adequacy)}
                          </span>
                        </td>
                        <td>
                          <span className="text-muted">
                            {getPrediction(item.adequacy, item.group, item.nutrient)}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <small className="text-muted me-2">{item.source || 'Mock'}</small>
                            {item.derpin_score && (
                              <span className="badge bg-info" title="DERPIn Score">
                                {(item.derpin_score * 100).toFixed(0)}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="card h-100">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-chart-bar me-2"></i>
                    Nutrient Adequacy Breakdown
                  </h5>
                  <div className="btn-group btn-group-sm" role="group">
                    <input 
                      type="radio" 
                      className="btn-check" 
                      name="metric" 
                      id="adequacy" 
                      value="adequacy"
                      checked={selectedMetric === 'adequacy'}
                      onChange={(e) => setSelectedMetric(e.target.value)}
                    />
                    <label className="btn btn-outline-primary" htmlFor="adequacy">Adequacy</label>

                    <input 
                      type="radio" 
                      className="btn-check" 
                      name="metric" 
                      id="deficiency" 
                      value="deficiency"
                      checked={selectedMetric === 'deficiency'}
                      onChange={(e) => setSelectedMetric(e.target.value)}
                    />
                    <label className="btn btn-outline-primary" htmlFor="deficiency">Deficiency</label>
                  </div>
                </div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={filteredData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <XAxis 
                        dataKey="nutrient" 
                        angle={-45}
                        textAnchor="end"
                        height={100}
                      />
                      <YAxis 
                        tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                      />
                      <Tooltip 
                        formatter={(value) => [
                          `${(value * 100).toFixed(1)}%`, 
                          selectedMetric === 'adequacy' ? 'Adequacy' : 'Deficiency Rate'
                        ]}
                        labelStyle={{ color: '#333' }}
                      />
                      <Legend />
                      <Bar 
                        dataKey={selectedMetric === 'adequacy' ? 'adequacy' : d => 1 - d.adequacy}
                        fill="#8884d8" 
                        name={selectedMetric === 'adequacy' ? 'Adequacy %' : 'Deficiency %'}
                        radius={[4, 4, 0, 0]}
                      >
                        {filteredData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={selectedMetric === 'adequacy' 
                              ? (entry.adequacy >= 0.8 ? '#28a745' : entry.adequacy >= 0.6 ? '#ffc107' : '#dc3545')
                              : COLORS[index % COLORS.length]
                            } 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card h-100">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-chart-pie me-2"></i>
                    Distribution by Group
                  </h5>
                </div>
                <div className="card-body">
                  {groupData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={groupData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {groupData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Avg Adequacy']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center text-muted py-5">
                      <i className="fas fa-chart-pie fa-3x mb-3"></i>
                      <p>No group data available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Vulnerability Analysis & Policy Recommendations */}
          {vulnerabilityAnalysis && (
            <div className="row g-4 mb-4">
              <div className="col-lg-4">
                <div className="card">
                  <div className="card-header bg-warning text-dark">
                    <h5 className="card-title mb-0">
                      <i className="fas fa-exclamation-triangle me-2"></i>
                      Priority Vulnerable Groups
                    </h5>
                  </div>
                  <div className="card-body">
                    {vulnerabilityAnalysis.priorityGroups.slice(0, 3).map((group, idx) => (
                      <div key={idx} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <div>
                          <strong>{group.group}</strong>
                          <div className="small text-muted">
                            Avg Adequacy: {(group.avgAdequacy * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="text-end">
                          <span className={`badge ${group.riskScore > 0.4 ? 'bg-danger' : group.riskScore > 0.2 ? 'bg-warning' : 'bg-success'}`}>
                            Risk: {(group.riskScore * 100).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card">
                  <div className="card-header bg-danger text-white">
                    <h5 className="card-title mb-0">
                      <i className="fas fa-alert me-2"></i>
                      Critical Nutrients
                    </h5>
                  </div>
                  <div className="card-body">
                    {vulnerabilityAnalysis.criticalNutrients.slice(0, 3).map((nutrient, idx) => (
                      <div key={idx} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <div>
                          <strong>{nutrient.nutrient}</strong>
                          <div className="small text-muted">
                            Affects {nutrient.affectedGroups} group(s)
                          </div>
                        </div>
                        <div className="text-end">
                          <span className="badge bg-danger">
                            {(nutrient.avgAdequacy * 100).toFixed(0)}% Adequate
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card">
                  <div className="card-header bg-info text-white">
                    <h5 className="card-title mb-0">
                      <i className="fas fa-map-marked-alt me-2"></i>
                      Regional Hotspots
                    </h5>
                  </div>
                  <div className="card-body">
                    {vulnerabilityAnalysis.priorityRegions.slice(0, 3).map((region, idx) => (
                      <div key={idx} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <div>
                          <strong>{region.region}</strong>
                          <div className="small text-muted">
                            Avg Adequacy: {(region.avgAdequacy * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="text-end">
                          <span className={`badge ${region.riskScore > 0.4 ? 'bg-danger' : region.riskScore > 0.2 ? 'bg-warning' : 'bg-success'}`}>
                            Risk: {(region.riskScore * 100).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Policy Recommendations */}
          {vulnerabilityAnalysis?.interventionRecommendations && vulnerabilityAnalysis.interventionRecommendations.length > 0 && (
            <div className="card mb-4">
              <div className="card-header bg-success text-white">
                <h5 className="card-title mb-0">
                  <i className="fas fa-lightbulb me-2"></i>
                  AI-Generated Policy Recommendations
                </h5>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {vulnerabilityAnalysis.interventionRecommendations.map((rec, idx) => (
                    <div key={idx} className="col-md-6">
                      <div className={`alert alert-${rec.priority === 'high' ? 'danger' : 'warning'} border-start border-4`}>
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="alert-heading">
                              <i className={`fas ${rec.type === 'targeted' ? 'fa-bullseye' : 'fa-globe'} me-2`}></i>
                              {rec.intervention}
                            </h6>
                            <p className="mb-2">{rec.target}</p>
                            <small>
                              <strong>Expected Impact:</strong> {rec.expectedImpact} | 
                              <strong> Timeline:</strong> {rec.timeframe}
                            </small>
                          </div>
                          <span className={`badge bg-${rec.priority === 'high' ? 'danger' : 'warning'}`}>
                            {rec.priority.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center mt-3">
                  <Link to="/simulations" className="btn btn-primary">
                    <i className="fas fa-flask me-2"></i>
                    Test These Interventions
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Model Status */}
          <div className="row">
            <div className="col-12">
              <div className={`alert ${modelReady ? 'alert-success' : 'alert-warning'} d-flex align-items-center`}>
                <i className={`fas ${modelReady ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2`}></i>
                <div>
                  <strong>DERPIn ML Model Status:</strong> 
                  {modelReady ? ' Ready for nutrient gap predictions' : ' Initializing...'}
                  {modelReady && (
                    <small className="d-block">
                      TensorFlow.js model trained on DERPIn data. Gap predictions and intervention effectiveness available.
                    </small>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!loading && !error && filteredData.length === 0 && (
        <div className="text-center py-5">
          <i className="fas fa-database fa-5x text-muted mb-4"></i>
          <h4 className="text-muted">No DERPIn Data Available</h4>
          <p className="text-muted">
            No nutrition adequacy data found for {country} in the DERPIn dataset. 
            Please try selecting a different country or check API connectivity.
          </p>
          <div className="mt-4">
            <button className="btn btn-primary me-2" onClick={loadData}>
              <i className="fas fa-sync me-2"></i>
              Retry Data Fetch
            </button>
            <a 
              href={`https://www.aagwa.org/${country}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-outline-primary"
            >
              <i className="fas fa-external-link-alt me-2"></i>
              View {country} Portal
            </a>
          </div>
        </div>
      )}
  {!loading && !error && filteredData.length > 0 && vulnerabilityAnalysis && (
  <StakeholderHub 
    country={country} 
    region={region} 
    vulnerabilityAnalysis={vulnerabilityAnalysis} 
  />
  )}
    </div>
     );
};

export default Dashboard;