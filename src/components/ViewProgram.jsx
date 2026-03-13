import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ResultView from './ResultView';
import './Dashboard.css'; // Reusing some base styles

const ViewProgram = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const program = location.state?.program;

  if (!program) {
    return (
      <div className="dashboard-container">
        <h2>Program Bulunamadı</h2>
        <button className="view-program-btn" onClick={() => navigate('/dashboard')}>
          Dashboard'a Dön
        </button>
      </div>
    );
  }

  // Parse the stored JSON strings back into objects (or use as text if they are pure strings)
  let dietData = program.diet_plan;
  let workoutData = program.workout_plan;

  try {
      if (typeof dietData === 'string' && (dietData.trim().startsWith('{') || dietData.trim().startsWith('['))) {
          dietData = JSON.parse(dietData);
      }
      if (typeof workoutData === 'string' && (workoutData.trim().startsWith('{') || workoutData.trim().startsWith('['))) {
          workoutData = JSON.parse(workoutData);
      }
  } catch(e) {
      console.warn("Could not parse plan data as JSON. Displaying as text.", e)
  }

  const resultData = {
      id: program.id,
      beslenme: dietData,
      antrenman: workoutData,
      edited_image: program.edited_image
  };

  return (
    <div className="dashboard-container" style={{maxWidth: '1200px'}}>
      <div className="dashboard-header">
        <h2>Program Detayları</h2>
        <button className="view-program-btn" onClick={() => navigate('/dashboard')}>
          &larr; Dashboard'a Dön
        </button>
      </div>
      
      <p style={{color: '#7f8c8d', marginBottom: '30px'}}>
          Oluşturulma Tarihi: {new Date(program.created_at).toLocaleDateString('tr-TR', { 
                      year: 'numeric', month: 'long', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                  })}
      </p>

      {/* Re-using your existing ResultView component! Notice the prop name is 'results' */}
      <ResultView results={resultData} />
    </div>
  );
};

export default ViewProgram;
