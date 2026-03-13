import React, { useState } from 'react';

export default function UserForm({ onSubmit, isSubmitting }) {
  const [formData, setFormData] = useState({
    yas: '',
    kilo: '',
    boy: '',
    hedef: 'Form Koruma',
    sporSikligi: 'Haftada 3 Gün',
    sporTuru: 'Fitness',
    sporYeri: 'Spor Salonu',
    ekipmanBilgisi: '',
    alerji: '',
    hastalik: ''
  });
  
  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData, file);
  };

  return (
    <div className="container" style={{ padding: '4rem 2rem', position: 'relative' }}>
      <div className="bg-orb orb-1"></div>
      
      <div className="glass-panel fade-in-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="text-center mb-4">
          <h1 style={{ fontSize: '2.5rem' }}>Fiziksel Profilin</h1>
          <p>Yapay zeka antrenörünün seni tanıyabilmesi için aşağıdaki bilgileri eksiksiz doldur.</p>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div className="d-flex gap-3 mb-3">
            <div className="form-group w-100">
              <label className="form-label">Yaş</label>
              <input type="number" name="yas" value={formData.yas} onChange={handleChange} className="form-control" placeholder="Örn: 24" required />
            </div>
            <div className="form-group w-100">
              <label className="form-label">Kilo (kg)</label>
              <input type="number" name="kilo" value={formData.kilo} onChange={handleChange} className="form-control" placeholder="Örn: 50" required />
            </div>
            <div className="form-group w-100">
              <label className="form-label">Boy (cm)</label>
              <input type="number" name="boy" value={formData.boy} onChange={handleChange} className="form-control" placeholder="Örn: 170" required />
            </div>
          </div>

          <div className="form-group mb-3">
            <label className="form-label">Hedefin</label>
            <div className="radio-group">
              <div className="radio-card">
                <input type="radio" id="hedef-kilo-verme" name="hedef" value="Kilo Vermek" checked={formData.hedef === 'Kilo Vermek'} onChange={handleChange} />
                <label htmlFor="hedef-kilo-verme">Kilo Vermek</label>
              </div>
              <div className="radio-card">
                <input type="radio" id="hedef-form-koruma" name="hedef" value="Form Koruma" checked={formData.hedef === 'Form Koruma'} onChange={handleChange} />
                <label htmlFor="hedef-form-koruma">Form Koruma</label>
              </div>
              <div className="radio-card">
                <input type="radio" id="hedef-kas-kazanma" name="hedef" value="Kas Kazanmak" checked={formData.hedef === 'Kas Kazanmak'} onChange={handleChange} />
                <label htmlFor="hedef-kas-kazanma">Kas Kazanmak</label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-3 mb-3" style={{ flexWrap: 'wrap' }}>
            <div className="form-group w-100" style={{ flex: '1 1 300px' }}>
              <label className="form-label">Haftada Kaç Gün Spor?</label>
              <select name="sporSikligi" value={formData.sporSikligi} onChange={handleChange} className="form-control">
                <option value="Haftada 1-2 Gün">Haftada 1-2 Gün</option>
                <option value="Haftada 3 Gün">Haftada 3 Gün</option>
                <option value="Haftada 4-5 Gün">Haftada 4-5 Gün</option>
                <option value="Her Gün">Her Gün</option>
              </select>
            </div>
            <div className="form-group w-100" style={{ flex: '1 1 300px' }}>
              <label className="form-label">Tercih Ettiğin Spor Türü</label>
              <select name="sporTuru" value={formData.sporTuru} onChange={handleChange} className="form-control">
                <option value="Fitness">Fitness</option>
                <option value="Pilates">Pilates</option>
                <option value="Yoga">Yoga</option>
                <option value="Ev Egzersizi">Ev Egzersizi</option>
                <option value="Koşu/Kardiyo">Koşu/Kardiyo</option>
              </select>
            </div>
            <div className="form-group w-100" style={{ flex: '1 1 200px' }}>
              <label className="form-label">Spor Yeri</label>
              <select name="sporYeri" value={formData.sporYeri} onChange={handleChange} className="form-control">
                <option value="Spor Salonu">Spor Salonu</option>
                <option value="Ev">Ev</option>
                <option value="Açık Alan">Açık Alan</option>
              </select>
            </div>
          </div>

          <div className="form-group mb-3">
            <label className="form-label">Sahip Olduğun Ekipmanlar (Eğer Evdeysen)</label>
            <input type="text" name="ekipmanBilgisi" value={formData.ekipmanBilgisi} onChange={handleChange} className="form-control" placeholder="Örn: 2kg dambıl, direnç lastiği vb." />
          </div>

          <div className="d-flex gap-3 mb-3" style={{ flexWrap: 'wrap' }}>
            <div className="form-group w-100" style={{ flex: '1 1 300px' }}>
              <label className="form-label">Besin Alerjin Var mı?</label>
              <input type="text" name="alerji" value={formData.alerji} onChange={handleChange} className="form-control" placeholder="Örn: Çilek, Yumurta, Laktoz..." required />
            </div>
            <div className="form-group w-100" style={{ flex: '1 1 300px' }}>
              <label className="form-label">Mevcut Bir Hastalığın Var mı?</label>
              <input type="text" name="hastalik" value={formData.hastalik} onChange={handleChange} className="form-control" placeholder="Örn: Bel fıtığı, Astım..." required />
            </div>
          </div>

          <div className="form-group mb-4">
            <label className="form-label">Vücut Görünümü Fotoğrafı (Zorunlu)</label>
            <div className="file-upload-wrapper">
              <input type="file" className="file-upload-input" onChange={handleFileChange} accept="image/*" required />
              <div className="file-upload-icon">📸</div>
              <h4>{file ? file.name : 'Fotoğraf Yüklemek İçin Tıklayın veya Sürükleyin'}</h4>
              <p className="mt-1">Yapay zeka analiz algoritması için görsel gereklidir.</p>
            </div>
          </div>

          <button type="submit" className="btn btn-accent w-100" style={{ padding: '1.2rem', fontSize: '1.1rem' }} disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="d-flex align-center gap-2 justify-center">
                <span className="loader" style={{ width: '24px', height: '24px', borderWidth: '2px' }}></span>
                Analiz Ediliyor...
              </span>
            ) : "Programımı Oluştur"}
          </button>
        </form>
      </div>
    </div>
  );
}
