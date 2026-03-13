import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function ResultView({ results, onReset }) {
  const { token } = useAuth();
  
  // Parsing the results, expecting structural arrays
  const antrenmanData = results?.antrenman?.[0]?.antrenman || "";
  const beslenmeData = results?.beslenme?.[0]?.beslenme || "";
  const programId = results?.id || null;

  const [editedImage, setEditedImage] = useState(results?.edited_image || null);
  const [showImage, setShowImage] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const handleToggleImage = async () => {
    // If we already have the image, just toggle visibility
    if (editedImage) {
      setShowImage(!showImage);
      return;
    }

    // Otherwise, we need to generate it
    if (!programId) {
      alert("Geçici program önizlemesinde fotoğraf oluşturulamaz. Lütfen kaydedilmiş bir programı inceleyin.");
      return;
    }

    setIsGeneratingImage(true);
    setShowImage(true); // Open the panel to show loading state

    try {
      const response = await axios.post(`http://localhost:3001/api/programs/${programId}/generate-image`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data && response.data.edited_image) {
        setEditedImage(response.data.edited_image);
      } else {
        throw new Error("Görsel verisi alınamadı.");
      }
    } catch (error) {
      console.error("Image generation error:", error);
      alert("Fotoğraf oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
      setShowImage(false);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Helper to render text with newlines
  const renderText = (text) => {
    return text.split('\n').map((str, index) => {
      // Basic markdown bold parsing
      const boldFormatted = str.split('**').map((part, i) => i % 2 === 1 ? <strong key={`b-${i}`}>{part}</strong> : part);
      return <p key={index} className="mb-1">{boldFormatted}</p>;
    });
  };

  return (
    <div className="container" style={{ padding: '4rem 2rem', position: 'relative' }}>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      
      <div className="text-center mb-4 fade-in-up">
        <h1 style={{ fontSize: '3rem' }}>Yapay Zeka Sonuçların</h1>
        <p>Senin için özel olarak hazırlanmış antrenman ve beslenme programın hazır.</p>
        
        <div className="d-flex gap-3 justify-center mt-3">
          <button 
            className="btn" 
            style={{ backgroundColor: '#2ecc71', color: 'white', fontWeight: 'bold' }} 
            onClick={handleToggleImage}
            disabled={isGeneratingImage}
          >
            {isGeneratingImage ? 'Fotoğraf Üretiliyor (1-2 Dk Sürebilir)...' : showImage ? 'Değişimi Gizle' : '1 Ay Sonraki Değişimini Gör! 📸'}
          </button>
          {onReset && <button className="btn btn-secondary" onClick={onReset} disabled={isGeneratingImage}>Yeni Program Oluştur</button>}
        </div>
      </div>

      {showImage && (
        <div className="glass-panel fade-in-up mb-4 text-center">
            <h2 style={{ color: '#f1c40f', marginBottom: '1rem' }}>Gelecekteki Sen!</h2>
            {isGeneratingImage ? (
                <div style={{ padding: '2rem', color: 'white' }}>
                  <div className="spinner-border text-success" role="status" style={{ width: '3rem', height: '3rem', marginBottom: '1rem' }}></div>
                  <p>Yapay zeka değişimini hesaplıyor ve fotoğrafını çiziyor. Lütfen bekleyin...</p>
                </div>
            ) : editedImage ? (
                <img 
                    src={editedImage} 
                    alt="1 Ay Sonraki Değişim" 
                    style={{ maxWidth: '100%', maxHeight: '500px', borderRadius: '12px', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }} 
                />
            ) : null}
        </div>
      )}

      <div className="d-flex gap-4" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Beslenme Programı */}
        <div className="glass-panel fade-in-up delay-100" style={{ flex: '1 1 500px' }}>
          <h2 style={{ color: '#ff0055', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            🥗 Beslenme Programın
          </h2>
          <div style={{ whiteSpace: 'pre-line', lineHeight: '1.8' }}>
            {renderText(beslenmeData)}
          </div>
        </div>

        {/* Antrenman Programı */}
        <div className="glass-panel fade-in-up delay-200" style={{ flex: '1 1 500px' }}>
          <h2 style={{ color: '#00f0ff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            💪 Antrenman Programın
          </h2>
          <div style={{ whiteSpace: 'pre-line', lineHeight: '1.8' }}>
            {renderText(antrenmanData)}
          </div>
        </div>
      </div>
    </div>
  );
}
