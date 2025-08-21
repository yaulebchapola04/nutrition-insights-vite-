import React, { useState, useMemo } from 'react';
import { Mail, Users, MapPin, Search, Filter, CheckCircle, Building, Globe, Phone, ExternalLink } from 'lucide-react';

const StakeholderHub = ({ country = "Global", region = "All Regions", vulnerabilityAnalysis = null }) => {
  // Enhanced stakeholder data with more realistic information
  const [stakeholders, setStakeholders] = useState([
    { 
      id: 1, 
      name: 'World Food Programme (WFP)', 
      type: 'UN Agency', 
      focus: ['Emergency Relief', 'School Meals', 'Cash Transfers'], 
      contact: 'contact@wfp.org',
      phone: '+39-06-65131',
      website: 'https://www.wfp.org',
      operationalAreas: ['Global', 'Sub-Saharan Africa', 'South Asia', 'Latin America'],
      capacity: 'Large Scale',
      expertise: ['Food Distribution', 'Logistics', 'Emergency Response'],
      priority: 'high',
      description: 'Leading humanitarian organization fighting hunger worldwide'
    },
    { 
      id: 2, 
      name: 'GAIN (Global Alliance for Improved Nutrition)', 
      type: 'International NGO', 
      focus: ['Food Fortification', 'Market Systems', 'Policy Advocacy'], 
      contact: 'info@gainhealth.org',
      phone: '+41-22-749-18-50',
      website: 'https://www.gainhealth.org',
      operationalAreas: ['Global', 'Asia', 'Africa'],
      capacity: 'Medium Scale',
      expertise: ['Fortification', 'Public-Private Partnerships', 'Market Development'],
      priority: 'high',
      description: 'Working to transform food systems to deliver more nutritious foods'
    },
    { 
      id: 3, 
      name: 'Ministry of Health', 
      type: 'Government', 
      focus: ['National Policy', 'Supplementation', 'Healthcare Systems'], 
      contact: 'secretary@moh.gov',
      phone: '+000-000-0000',
      website: 'https://www.moh.gov',
      operationalAreas: [country],
      capacity: 'Large Scale',
      expertise: ['Policy Development', 'Healthcare Infrastructure', 'Regulatory Framework'],
      priority: 'critical',
      description: 'National government body responsible for health policy and programs'
    },
    { 
      id: 4, 
      name: 'Helen Keller International', 
      type: 'NGO', 
      focus: ['Vitamin A Supplementation', 'Nutrition Education', 'Maternal Health'], 
      contact: 'programs@hki.org',
      phone: '+1-212-532-0544',
      website: 'https://www.hki.org',
      operationalAreas: ['Asia', 'Africa', 'United States'],
      capacity: 'Medium Scale',
      expertise: ['Vitamin A Programs', 'Community Mobilization', 'Health Education'],
      priority: 'medium',
      description: 'Preventing blindness and reducing malnutrition worldwide'
    },
    { 
      id: 5, 
      name: 'IFPRI', 
      type: 'Research Institution', 
      focus: ['Policy Research', 'Data Analysis', 'Impact Evaluation'], 
      contact: 'ifpri-info@cgiar.org',
      phone: '+1-202-862-5600',
      website: 'https://www.ifpri.org',
      operationalAreas: ['Global'],
      capacity: 'Research Focus',
      expertise: ['Research & Analysis', 'Policy Modeling', 'Evidence Generation'],
      priority: 'medium',
      description: 'Providing research-based policy solutions for food and nutrition security'
    },
    {
      id: 6,
      name: 'UNICEF',
      type: 'UN Agency',
      focus: ['Child Nutrition', 'WASH', 'Education'],
      contact: 'info@unicef.org',
      phone: '+1-212-326-7000',
      website: 'https://www.unicef.org',
      operationalAreas: ['Global'],
      capacity: 'Large Scale',
      expertise: ['Child Health', 'Emergency Response', 'Program Implementation'],
      priority: 'high',
      description: 'Working for every child\'s right to survive and thrive'
    },
    {
      id: 7,
      name: 'Nutrition International',
      type: 'NGO',
      focus: ['Micronutrient Supplementation', 'Fortification', 'Advocacy'],
      contact: 'info@nutritionintl.org',
      phone: '+1-613-782-6560',
      website: 'https://www.nutritionintl.org',
      operationalAreas: ['Global', 'Asia', 'Africa'],
      capacity: 'Medium Scale',
      expertise: ['Supplementation Programs', 'Technical Assistance', 'Capacity Building'],
      priority: 'high',
      description: 'Dedicated to delivering nutrition interventions at scale'
    }
  ]);

  const [message, setMessage] = useState('');
  const [selectedStakeholders, setSelectedStakeholders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [showDetails, setShowDetails] = useState({});

  // Enhanced filtering logic
  const filteredStakeholders = useMemo(() => {
    return stakeholders.filter(stakeholder => {
      const matchesSearch = stakeholder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stakeholder.focus.some(f => f.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           stakeholder.expertise.some(e => e.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = filterType === 'All' || stakeholder.type === filterType;
      const matchesPriority = filterPriority === 'All' || stakeholder.priority === filterPriority;
      
      // Filter by operational area if country is specified
      const matchesArea = country === 'Global' || 
                         stakeholder.operationalAreas.includes('Global') ||
                         stakeholder.operationalAreas.includes(country) ||
                         stakeholder.operationalAreas.includes(region);

      return matchesSearch && matchesType && matchesPriority && matchesArea;
    });
  }, [stakeholders, searchTerm, filterType, filterPriority, country, region]);

  const toggleStakeholderSelection = (id) => {
    setSelectedStakeholders(prev =>
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const toggleDetails = (id) => {
    setShowDetails(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSendMessage = () => {
    const selectedNames = stakeholders
      .filter(s => selectedStakeholders.includes(s.id))
      .map(s => s.name)
      .join(', ');
    
    alert(`Message would be sent to: ${selectedNames}\n\nMessage: "${message}"\n\nIn a production environment, this would integrate with email services like SendGrid, AWS SES, or similar.`);
    setMessage('');
    setSelectedStakeholders([]);
  };

  const getRecommendedStakeholders = () => {
    if (!vulnerabilityAnalysis) return [];
    
    const recommendations = [];
    
    // Add recommendations based on critical nutrients
    if (vulnerabilityAnalysis.criticalNutrients) {
      vulnerabilityAnalysis.criticalNutrients.forEach(nutrient => {
        if (nutrient.nutrient.toLowerCase().includes('vitamin a')) {
          recommendations.push({ id: 4, reason: `Vitamin A expertise for ${nutrient.nutrient}` });
          recommendations.push({ id: 7, reason: `Supplementation programs for ${nutrient.nutrient}` });
        }
        if (nutrient.nutrient.toLowerCase().includes('iron') || nutrient.nutrient.toLowerCase().includes('fortification')) {
          recommendations.push({ id: 2, reason: `Food fortification expertise for ${nutrient.nutrient}` });
        }
      });
    }

    // Add recommendations based on priority groups
    if (vulnerabilityAnalysis.priorityGroups) {
      vulnerabilityAnalysis.priorityGroups.forEach(group => {
        if (group.group.toLowerCase().includes('child')) {
          recommendations.push({ id: 6, reason: `Child nutrition focus for ${group.group}` });
        }
        if (group.group.toLowerCase().includes('school') || group.group.toLowerCase().includes('student')) {
          recommendations.push({ id: 1, reason: `School feeding programs for ${group.group}` });
        }
      });
    }

    // Remove duplicates and limit to top 3
    const unique = recommendations.filter((rec, index, self) => 
      index === self.findIndex(r => r.id === rec.id)
    ).slice(0, 3);

    return unique;
  };

  const recommendedStakeholders = getRecommendedStakeholders();

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'critical': return 'badge bg-danger';
      case 'high': return 'badge bg-warning text-dark';
      case 'medium': return 'badge bg-primary';
      default: return 'badge bg-secondary';
    }
  };

  return (
    <div className="container-fluid px-3">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-primary text-white">
              <h4 className="card-title mb-0 d-flex align-items-center">
                <Users className="me-2" size={24} />
                Stakeholder Collaboration Hub
              </h4>
              <p className="mb-0 mt-2 opacity-75">
                Connect with organizations addressing nutrition challenges in {region !== 'All Regions' ? `${region}, ` : ''}{country}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="input-group">
                    <span className="input-group-text">
                      <Search size={16} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search organizations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    <option value="UN Agency">UN Agencies</option>
                    <option value="Government">Government</option>
                    <option value="NGO">NGOs</option>
                    <option value="International NGO">International NGOs</option>
                    <option value="Research Institution">Research</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                  >
                    <option value="All">All Priorities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                  </select>
                </div>

                <div className="col-md-2">
                  <div className="d-flex align-items-center h-100">
                    <Filter size={16} className="me-2 text-muted" />
                    <span className="text-muted">{filteredStakeholders.length} found</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      {recommendedStakeholders.length > 0 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="alert alert-info">
              <h6 className="alert-heading">🤖 AI-Recommended Partners</h6>
              <div className="row g-2">
                {recommendedStakeholders.map(rec => {
                  const stakeholder = stakeholders.find(s => s.id === rec.id);
                  return (
                    <div key={rec.id} className="col-md-4">
                      <div className="card h-100 border-info">
                        <div className="card-body p-3">
                          <h6 className="card-title mb-1 text-truncate">{stakeholder?.name}</h6>
                          <p className="card-text small text-muted mb-2">{rec.reason}</p>
                          <button
                            onClick={() => toggleStakeholderSelection(rec.id)}
                            className={`btn btn-sm ${selectedStakeholders.includes(rec.id) ? 'btn-success' : 'btn-outline-primary'}`}
                          >
                            {selectedStakeholders.includes(rec.id) ? 'Selected ✓' : 'Select'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="row">
        {/* Stakeholders List */}
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Available Organizations ({filteredStakeholders.length})</h5>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                {filteredStakeholders.map(stakeholder => (
                  <div
                    key={stakeholder.id}
                    className={`list-group-item ${
                      selectedStakeholders.includes(stakeholder.id) ? 'list-group-item-primary' : ''
                    }`}
                  >
                    <div className="d-flex align-items-start">
                      <div className="form-check me-3 mt-1">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`stakeholder-${stakeholder.id}`}
                          checked={selectedStakeholders.includes(stakeholder.id)}
                          onChange={() => toggleStakeholderSelection(stakeholder.id)}
                        />
                      </div>
                      
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <h6 className="mb-1">{stakeholder.name}</h6>
                            <span className={getPriorityBadge(stakeholder.priority)}>
                              {stakeholder.priority}
                            </span>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => toggleDetails(stakeholder.id)}
                          >
                            {showDetails[stakeholder.id] ? 'Less' : 'Details'}
                          </button>
                        </div>
                        
                        <div className="mb-2">
                          <small className="text-muted d-flex align-items-center">
                            <Building size={14} className="me-1" />
                            {stakeholder.type} • {stakeholder.capacity}
                          </small>
                        </div>
                        
                        <p className="mb-2 text-muted small">{stakeholder.description}</p>
                        
                        <div className="mb-2">
                          {stakeholder.focus.map(focus => (
                            <span key={focus} className="badge bg-light text-dark me-1 mb-1">
                              {focus}
                            </span>
                          ))}
                        </div>

                        {showDetails[stakeholder.id] && (
                          <div className="border-top pt-3 mt-3">
                            <div className="row g-2">
                              <div className="col-md-6">
                                <small className="d-flex align-items-center mb-1">
                                  <Mail size={14} className="me-2 text-muted" />
                                  <a href={`mailto:${stakeholder.contact}`} className="text-decoration-none">
                                    {stakeholder.contact}
                                  </a>
                                </small>
                              </div>
                              <div className="col-md-6">
                                <small className="d-flex align-items-center mb-1">
                                  <Phone size={14} className="me-2 text-muted" />
                                  {stakeholder.phone}
                                </small>
                              </div>
                              <div className="col-md-6">
                                <small className="d-flex align-items-center mb-1">
                                  <Globe size={14} className="me-2 text-muted" />
                                  <a href={stakeholder.website} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                                    Website <ExternalLink size={12} />
                                  </a>
                                </small>
                              </div>
                              <div className="col-md-6">
                                <small className="d-flex align-items-center mb-1">
                                  <MapPin size={14} className="me-2 text-muted" />
                                  {stakeholder.operationalAreas.join(', ')}
                                </small>
                              </div>
                              <div className="col-12">
                                <small>
                                  <strong>Expertise:</strong> {stakeholder.expertise.join(', ')}
                                </small>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Message Composition */}
        <div className="col-lg-4">
          <div className="card sticky-top" style={{ top: '20px' }}>
            <div className="card-header bg-success text-white">
              <h5 className="card-title mb-0 d-flex align-items-center">
                <Mail className="me-2" size={20} />
                Compose Message
              </h5>
            </div>
            <div className="card-body">
              {/* Selected Organizations */}
              {selectedStakeholders.length > 0 && (
                <div className="mb-3">
                  <h6 className="mb-2">Selected Organizations ({selectedStakeholders.length}):</h6>
                  <div className="border rounded p-2" style={{ maxHeight: '120px', overflowY: 'auto' }}>
                    {selectedStakeholders.map(id => {
                      const stakeholder = stakeholders.find(s => s.id === id);
                      return (
                        <div key={id} className="d-flex justify-content-between align-items-center mb-1">
                          <span className="badge bg-primary me-2 text-truncate" style={{ maxWidth: '200px' }}>
                            {stakeholder?.name}
                          </span>
                          <button
                            onClick={() => toggleStakeholderSelection(id)}
                            className="btn btn-sm btn-outline-danger"
                            style={{ fontSize: '12px', padding: '2px 6px' }}
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Message Input */}
              <div className="mb-3">
                <label htmlFor="messageText" className="form-label">Message:</label>
                <textarea
                  id="messageText"
                  className="form-control"
                  rows="8"
                  placeholder={selectedStakeholders.length === 0 
                    ? "Select organizations above to compose a message..."
                    : `Dear colleagues,

I am reaching out regarding our nutrition analysis for ${country}. Our assessment has identified critical gaps and opportunities where collaboration could make a significant impact.

Key findings include:
${vulnerabilityAnalysis?.criticalNutrients ? vulnerabilityAnalysis.criticalNutrients.slice(0, 2).map(n => `• ${n.nutrient} deficiency concerns`).join('\n') : '• [Add specific findings]'}

I would welcome the opportunity to discuss potential collaboration and share our detailed findings.

Best regards`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={selectedStakeholders.length === 0}
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Send Button */}
              <div className="d-grid">
                <button
                  onClick={handleSendMessage}
                  disabled={selectedStakeholders.length === 0 || message.trim() === ''}
                  className={`btn ${
                    selectedStakeholders.length === 0 || message.trim() === ''
                      ? 'btn-secondary'
                      : 'btn-primary'
                  }`}
                >
                  <Mail size={16} className="me-2" />
                  Send to {selectedStakeholders.length} Organization{selectedStakeholders.length !== 1 ? 's' : ''}
                </button>
              </div>

              {selectedStakeholders.length === 0 && (
                <div className="alert alert-info mt-3 mb-0">
                  <small>
                    <i className="fas fa-info-circle me-1"></i>
                    Select organizations from the list to enable messaging
                  </small>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StakeholderHub;