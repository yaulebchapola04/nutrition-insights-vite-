import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="row align-items-center mb-5">
         <h1 className="display-4 fw-bold text-warning mb-4">
            Welcome to Nutrition-Insights Platform
          </h1>
          <div className="container-sm col-md-6"> <p className="lead mb-4 text-info align-text-center">
            Analyze nutrient gaps and simulate interventions across African countries.
            Make data-driven decisions to improve nutrition outcomes for vulnerable populations.
          </p></div>
        <div className="col-md-6 offset-md-3">
          <div className="d-grid gap-2 d-md-flex justify-content-md-start">
            <Link to="/dashboard" className="btn btn-info btn-lg px-4 me-md-2">
              <i className="fas fa-chart-bar me-2"></i>
              View Dashboard
            </Link>
            <Link to="/simulations" className="btn btn-outline-success btn-lg px-4">
              <i className="fas fa-flask me-2"></i>
              Run Simulations
            </Link>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="text-center">
            <i className="fas fa-heartbeat text-primary" style={{ fontSize: '10rem' }}></i>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="row g-4 py-5">
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-search  mb-3" style={{ fontSize: '3rem' }}></i>
              <h5 className="card-title text-primary ">Identify Nutrient Gaps</h5>
              <p className="card-text">
                Analyzing DERPIn nutrient adequacy data across Senegal, Ghana, Benin, Uganda, and Malawi 
                to identify where deficiencies exist and their severity.
              </p>
            </div>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-users mb-3" style={{ fontSize: '3rem' }}></i>
              <h5 className="card-title text-success ">Prioritize Vulnerable Populations</h5>
              <p className="card-text">
                Using AI models to identify the most vulnerable population groups (children, women, elderly) 
                and prioritize interventions for maximum impact.
              </p>
            </div>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <i className="fas fa-chart-line  mb-3" style={{ fontSize: '3rem' }}></i>
              <h5 className="card-title text-danger">Simulate Intervention Impact</h5>
              <p className="card-text">
                Modelling the effectiveness of nutrition interventions before implementation 
                to optimize resource allocation and policy decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Call to Action */}
      <div className="row py-5">
        <div className="col-12">
          <div className="card bg-primary text-white">
            <div className="card-body text-center py-5">
              <h2 className="card-title mb-4">Ready to Drive Nutrition Policy Impact?</h2>
              <p className="card-text lead mb-4">
                Start analyzing DERPIn nutrient adequacy data and running intervention simulations 
                to create evidence-based nutrition policies for vulnerable populations.
              </p>
              <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                <Link to="/dashboard" className="btn btn-light btn-lg me-md-2">
                  <i className="fas fa-chart-bar me-2"></i>
                  Analyze Nutrient Gaps
                </Link>
                <Link to="/simulations" className="btn btn-outline-light btn-lg">
                  <i className="fas fa-flask me-2"></i>
                  Simulate Interventions
                </Link>
              </div>
              <div className="mt-4">
                <small className="opacity-75">
                  <i className="fas fa-database me-1"></i>
                  Powered by AGWAA DERPIn API & FS-COR Platform
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;