import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, Area, AreaChart, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { predictGap, simulateIntervention } from '../models/predictor';
import { fetchCountryProfile, analyzeVulnerabilityPatterns, getCountryRegions } from '../services/api';
import React, { useState, useEffect, useCallback } from "react";
import { Link } from 'react-router-dom';


const Simulations = () => {
  const [intervention, setIntervention] = useState(0); // 0-50% boost
  const [interventionType, setInterventionType] = useState('universal');
  const [country, setCountry] = useState('Senegal');
  const [region, setRegion] = useState('All Regions');
  const [simData, setSimData] = useState([]);
  const [baseData, setBaseData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [simulationHistory, setSimulationHistory] = useState([]);
  const [policyRecommendations, setPolicyRecommendations] = useState([]);
  const [targetGroup, setTargetGroup] = useState('all');
  const [error, setError] = useState(null);

  // DERPIn Challenge countries
  const countries = ['Senegal', 'Ghana', 'Benin', 'Uganda', 'Malawi'];
  const interventionTypes = {
    'universal': { 
      label: 'Universal Coverage', 
      multiplier: 1.0,
      description: 'Broad population-wide interventions (food fortification, public health campaigns)',
      cost: 'Medium',
      timeline: '12-24 months'
    },
    'targeted': { 
      label: 'Targeted High-Risk Groups', 
      multiplier: 1.3,
      description: 'Focused interventions for most vulnerable populations (supplementation programs)',
      cost: 'High', 
      timeline: '6-12 months'
    },
    'fortification': { 
      label: 'Food Fortification', 
      multiplier: 0.8,
      description: 'Mandatory fortification of staple foods (flour, oil, salt)',
      cost: 'Low',
      timeline: '18-36 months'
    },
    'supplementation': { 
      label: 'Direct Supplementation', 
      multiplier: 1.2,
      description: 'Direct nutrient supplementation programs (iron, vitamin A, zinc)',
      cost: 'High',
      timeline: '3-6 months'
    },
    'education': {
      label: 'Nutrition Education',
      multiplier: 0.6,
      description: 'Community education and behavior change programs',
      cost: 'Low',
      timeline: '24-48 months'
    }
  };

  // Load base data when country changes
  useEffect(() => {
    const loadBaseData = async () => {
      setLoading(true);
      try {
        // Use comprehensive country profile (AGWAA + FS-COR)
        const data = await fetchCountryProfile(country);
        setBaseData(data);
        
        // Initialize simulation data
        const initialSimData = data.map(item => ({
          ...item,
          simulatedAdequacy: item.adequacy,
          simulatedGap: predictGap ? predictGap(item.adequacy, item.group, item.nutrient, item.region) : 1 - item.adequacy,
          improvement: 0,
          cost_effectiveness: 1.0
        }));
        setSimData(initialSimData);
        
        // Generate policy recommendations based on data
        const analysis = analyzeVulnerabilityPatterns(data);
        setPolicyRecommendations(analysis.interventionRecommendations || []);
        
      } catch (error) {
        console.error('Failed to load DERPIn data:', error);
        setSimData([]);
        setPolicyRecommendations([]);
      } finally {
        setLoading(false);
      }
    };
    loadBaseData();
  }, [country]);

  // Filter data by region
  const filteredData = region === 'All Regions' 
    ? baseData 
    : baseData.filter(item => item.region === region);

  // Run advanced simulation with DERPIn model
  const runSimulation = useCallback(() => {
    if (!filteredData.length) return;

    try {
      // Use enhanced simulation from predictor model
      const simulatedData = simulateIntervention(filteredData, intervention, interventionType);
      
      // Filter by target group if specified
      const finalData = targetGroup === 'all' 
        ? simulatedData 
        : simulatedData.filter(item => item.group.toLowerCase().includes(targetGroup.toLowerCase()));
      
      setSimData(finalData);

      // Add to history with enhanced metadata
      const avgImprovement = finalData.reduce((sum, item) => sum + item.improvement, 0) / finalData.length;
      const costEffectiveness = avgImprovement / interventionTypes[interventionType].multiplier;
      
      const historyEntry = {
        id: Date.now(),
        intervention,
        interventionType,
        country,
        region,
        targetGroup,
        timestamp: new Date().toLocaleTimeString(),
        avgImprovement: avgImprovement,
        costEffectiveness: costEffectiveness,
        affectedNutrients: finalData.length,
        highImpactCount: finalData.filter(item => item.improvement > 15).length
      };
      
      setSimulationHistory(prev => [historyEntry, ...prev.slice(0, 9)]); // Keep last 10
      
    } catch (error) {
      console.error('Simulation failed:', error);
      setError('Simulation failed. Please try again.');
    }
  }, [filteredData, intervention, interventionType, targetGroup]);

  // Clear simulation
  const clearSimulation = () => {
    setSimData(filteredData.map(item => ({
      ...item,
      simulatedAdequacy: item.adequacy,
      simulatedGap: predictGap ? predictGap(item.adequacy, item.group, item.nutrient, item.region) : 1 - item.adequacy,
      improvement: 0,
      cost_effectiveness: 1.0
    })));
    setIntervention(0);
    setTargetGroup('all');
  };

  // Get color based on improvement
  const getImprovementColor = (improvement) => {
    if (improvement > 15) return 'text-success';
    if (improvement > 5) return 'text-warning';
    return 'text-muted';
  };

  // Prepare chart data
  const chartData = simData.map(item => ({
    nutrient: item.nutrient,
    baseline: item.adequacy * 100,
    simulated: item.simulatedAdequacy * 100,
    improvement: item.improvement
  }));

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="text-primary mb-0">
                <i className="fas fa-flask me-2"></i>
                DERPIn Intervention Simulations
              </h2>
              <p className="lead text-muted">
                Model the impact of nutrition interventions on adequacy rates for evidence-based policy decisions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="card-title mb-0">
            <i className="fas fa-sliders-h me-2"></i>
            Simulation Parameters
          </h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-2">
              <label htmlFor="countrySelect" className="form-label">Country</label>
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

            <div className="col-md-2">
              <label htmlFor="regionSelect" className="form-label">Region</label>
              <select
                id="regionSelect"
                className="form-select"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                disabled={loading}
              >
                <option value="All Regions">All Regions</option>
                {getCountryRegions(country)?.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <label htmlFor="interventionType" className="form-label">Intervention Type</label>
              <select 
                id="interventionType"
                className="form-select"
                value={interventionType}
                onChange={(e) => setInterventionType(e.target.value)}
              >
                {Object.entries(interventionTypes).map(([key, type]) => (
                  <option key={key} value={key}>{type.label}</option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <label htmlFor="targetGroup" className="form-label">Target Group</label>
              <select 
                id="targetGroup"
                className="form-select"
                value={targetGroup}
                onChange={(e) => setTargetGroup(e.target.value)}
              >
                <option value="all">All Groups</option>
                <option value="children">Children</option>
                <option value="women">Women</option>
                <option value="elderly">Elderly</option>
              </select>
            </div>

            <div className="col-md-3">
              <label htmlFor="interventionSlider" className="form-label">
                Intervention Intensity: {intervention}%
              </label>
              <input
                type="range"
                className="form-range"
                id="interventionSlider"
                min="0"
                max="50"
                step="1"
                value={intervention}
                onChange={(e) => setIntervention(parseInt(e.target.value))}
              />
              <div className="d-flex justify-content-between">
                <small className="text-muted">0%</small>
                <small className="text-muted">50%</small>
              </div>
            </div>

            <div className="col-md-1">
              <label className="form-label">&nbsp;</label>
              <div className="d-grid gap-2">
                <button 
                  className="btn btn-primary"
                  onClick={runSimulation}
                  disabled={loading || !filteredData.length}
                >
                  <i className="fas fa-play me-2"></i>
                  Run
                </button>
                <button 
                  className="btn btn-outline-secondary"
                  onClick={clearSimulation}
                >
                  <i className="fas fa-undo me-2"></i>
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Intervention Description */}
          <div className="mt-3">
            <div className="alert alert-info">
              <div className="row">
                <div className="col-md-8">
                  <strong>{interventionTypes[interventionType].label}:</strong>
                  <span className="ms-2">{interventionTypes[interventionType].description}</span>
                </div>
                <div className="col-md-4 text-md-end">
                  <small>
                    <strong>Cost:</strong> {interventionTypes[interventionType].cost} | 
                    <strong> Timeline:</strong> {interventionTypes[interventionType].timeline}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading DERPIn simulation data for {country}...</p>
        </div>
      )}

      {!loading && simData.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="row g-4 mb-4">
            <div className="col-md-3">
              <div className="card bg-primary text-white">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Avg Improvement</h6>
                      <h3 className="mb-0">
                        {simData.length > 0 
                          ? (simData.reduce((sum, item) => sum + item.improvement, 0) / simData.length).toFixed(1)
                          : 0
                        }%
                      </h3>
                    </div>
                    <i className="fas fa-arrow-up fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-success text-white">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">High Impact</h6>
                      <h3 className="mb-0">
                        {simData.filter(item => item.improvement > 15).length}
                      </h3>
                    </div>
                    <i className="fas fa-star fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-info text-white">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Nutrients Improved</h6>
                      <h3 className="mb-0">
                        {simData.filter(item => item.improvement > 0).length}
                      </h3>
                    </div>
                    <i className="fas fa-chart-line fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-3">
              <div className="card bg-warning text-white">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="card-title text-uppercase mb-1">Cost Effectiveness</h6>
                      <h3 className="mb-0">
                        {simData.length > 0 
                          ? (simData.reduce((sum, item) => sum + (item.improvement / interventionTypes[interventionType].multiplier), 0) / simData.length).toFixed(1)
                          : 0
                        }
                      </h3>
                    </div>
                    <i className="fas fa-dollar-sign fa-2x opacity-75"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results Table */}
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h5 className="card-title mb-0">
                <i className="fas fa-table me-2"></i>
                Simulation Results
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
                      <th>Baseline</th>
                      <th>After Intervention</th>
                      <th>Improvement</th>
                      <th>Gap Prediction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simData.map((item, idx) => (
                      <tr key={idx}>
                        <td><strong>{item.nutrient}</strong></td>
                        <td>
                          <span className="badge bg-secondary">{item.group}</span>
                        </td>
                        <td>
                          <small className="text-muted">{item.region}</small>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="progress me-2" style={{ width: '60px', height: '8px' }}>
                              <div 
                                className="progress-bar bg-danger"
                                style={{ width: `${item.adequacy * 100}%` }}
                              ></div>
                            </div>
                            <span>{(item.adequacy * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="progress me-2" style={{ width: '60px', height: '8px' }}>
                              <div 
                                className="progress-bar bg-success"
                                style={{ width: `${item.simulatedAdequacy * 100}%` }}
                              ></div>
                            </div>
                            <span>{(item.simulatedAdequacy * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`fw-bold ${getImprovementColor(item.improvement)}`}>
                            +{item.improvement.toFixed(1)}%
                            {item.effectiveness && (
                              <div className="small text-muted">
                                Effectiveness: {(item.effectiveness * 100).toFixed(0)}%
                              </div>
                            )}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">
                            {(item.simulatedGap * 100).toFixed(1)}%
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="card">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-chart-bar me-2"></i>
                    Before vs After Comparison
                  </h5>
                </div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <XAxis 
                        dataKey="nutrient" 
                        angle={-45}
                        textAnchor="end"
                        height={100}
                      />
                      <YAxis 
                        tickFormatter={(value) => `${value}%`}
                      />
                      <Tooltip 
                        formatter={(value, name) => [
                          `${value.toFixed(1)}%`, 
                          name === 'baseline' ? 'Baseline' : name === 'simulated' ? 'After Intervention' : 'Improvement'
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="baseline" fill="#dc3545" name="Baseline" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="simulated" fill="#28a745" name="After Intervention" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-lightbulb me-2"></i>
                    Policy Recommendations
                  </h5>
                </div>
                <div className="card-body">
                  {policyRecommendations.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {policyRecommendations.slice(0, 3).map((rec, idx) => (
                        <div key={idx} className="list-group-item px-0">
                          <div className="d-flex justify-content-between align-items-start">
                            <div className="flex-grow-1">
                              <h6 className="mb-1">
                                <i className={`fas ${rec.type === 'targeted' ? 'fa-bullseye' : 'fa-globe'} me-1 text-primary`}></i>
                                {rec.intervention}
                              </h6>
                              <p className="mb-1 small text-muted">{rec.target}</p>
                              <small className="text-success">
                                <strong>{rec.expectedImpact}</strong> impact in {rec.timeframe}
                              </small>
                            </div>
                            <span className={`badge ms-2 ${rec.priority === 'high' ? 'bg-danger' : 'bg-warning'}`}>
                              {rec.priority.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted py-4">
                      <i className="fas fa-lightbulb fa-3x mb-3"></i>
                      <p>Run a simulation to get policy recommendations</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card">
                <div className="card-header bg-light">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-history me-2"></i>
                    Simulation History
                  </h5>
                </div>
                <div className="card-body">
                  {simulationHistory.length > 0 ? (
                    <div className="list-group list-group-flush">
                      {simulationHistory.slice(0, 5).map((entry, idx) => (
                        <div key={entry.id} className="list-group-item px-0">
                          <div className="d-flex justify-content-between align-items-start">
                            <div className="flex-grow-1">
                              <h6 className="mb-1">
                                {entry.intervention}% {interventionTypes[entry.interventionType].label}
                              </h6>
                              <p className="mb-1 small">
                                {entry.country} | {entry.region} | {entry.targetGroup}
                              </p>
                              <div className="row g-2 mb-1">
                                <div className="col-6">
                                  <small className={getImprovementColor(entry.avgImprovement)}>
                                    Avg: +{entry.avgImprovement.toFixed(1)}%
                                  </small>
                                </div>
                                <div className="col-6">
                                  <small className="text-info">
                                    CE: {entry.costEffectiveness.toFixed(1)}
                                  </small>
                                </div>
                              </div>
                            </div>
                            <small className="text-muted">{entry.timestamp}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted py-4">
                      <i className="fas fa-history fa-3x mb-3"></i>
                      <p>No simulations run yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!loading && simData.length === 0 && (
        <div className="text-center py-5">
          <i className="fas fa-flask fa-5x text-muted mb-4"></i>
          <h4 className="text-muted">No DERPIn Simulation Data</h4>
          <p className="text-muted">
            Please select a country and wait for DERPIn data to load before running intervention simulations.
          </p>
          <div className="mt-4">
            <button className="btn btn-primary me-2" disabled={loading}>
              <i className="fas fa-sync me-2"></i>
              {loading ? 'Loading...' : 'Refresh Data'}
            </button>
            <a 
              href={`https://www.aagwa.org/${country}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-outline-primary"
            >
              <i className="fas fa-external-link-alt me-2"></i>
              View {country} DERPIn Portal
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default Simulations;