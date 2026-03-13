import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css'; // Let's add some basic styling

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/programs', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setPrograms(response.data);
      } catch (error) {
        console.error("Failed to fetch programs", error);
        if (error.response?.status === 401 || error.response?.status === 403) {
            logout();
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) {
        fetchPrograms();
    }
  }, [token, logout]);

  const handleCreateNew = () => {
    navigate('/create-program');
  };

  const handleLogout = () => {
      logout();
      navigate('/login');
  }

  const handleViewProgram = (program) => {
      // Navigate to a detail view, passing the program data
      navigate('/view-program', { state: { program } });
  }

  const handleDeleteProgram = async (programId, event) => {
    event.stopPropagation(); // Prevent the card click if you ever add one
    if (window.confirm("Bu programı silmek istediğinize emin misiniz?")) {
      try {
        await axios.delete(`http://localhost:3001/api/programs/${programId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        // Remove the deleted program from the state
        setPrograms(programs.filter(p => p.id !== programId));
      } catch (error) {
        console.error("Failed to delete program", error);
        alert("Program silinirken bir hata oluştu.");
      }
    }
  }

  if (loading) return <div className="dashboard-loading">Programlar yükleniyor...</div>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Hoşgeldin, {user?.username}!</h2>
        <button onClick={handleLogout} className="logout-button">Çıkış Yap</button>
      </header>
      
      <div className="dashboard-actions">
        <button className="create-new-button" onClick={handleCreateNew}>
          + Yeni Program Oluştur
        </button>
      </div>

      <div className="programs-list">
        <h3>Geçmiş Programların</h3>
        {programs.length === 0 ? (
          <p className="no-programs">Henüz bir program oluşturmadınız. Hadi başlayalım!</p>
        ) : (
          <div className="program-cards">
            {programs.map(prog => (
              <div key={prog.id} className="program-card">
                <div className="program-card-date">
                  {new Date(prog.created_at).toLocaleDateString('tr-TR', { 
                      year: 'numeric', month: 'long', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                  })}
                </div>
                {/* Parse the form data to show what they asked for */}
                <div className="program-card-details">
                    Hedef: {JSON.parse(prog.form_data).fitnessGoal || 'Belirtilmedi'}
                </div>
                <div className="program-card-actions">
                  <button 
                    className="view-program-btn"
                    onClick={() => handleViewProgram(prog)}
                  >
                    Programı İncele
                  </button>
                  <button 
                    className="delete-program-btn"
                    onClick={(e) => handleDeleteProgram(prog.id, e)}
                    title="Sil"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
