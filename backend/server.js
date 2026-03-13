const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const bcrypt = require('bcrypt');
const jwt = require('jwt-simple');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const FormData = require('form-data');
const axios = require('axios');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const upload = multer({ dest: 'uploads/' }); // Save to disk instead of memory so we can retrieve it later

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key';

let db;

// Initialize Database connection
async function initDb() {
  const dbFile = process.env.DB_FILE || './fitness_ai_db.sqlite';
  const dbPath = path.resolve(__dirname, dbFile);
  
  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });
  console.log('Connected to SQLite Database');
}

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token == null) return res.sendStatus(401);

  try {
    const user = jwt.decode(token, JWT_SECRET);
    req.user = user;
    next();
  } catch (err) {
    return res.sendStatus(403);
  }
};

// --- AUTHENTICATION ROUTES ---

// Register
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const userId = uuidv4();

    await db.run(
      'INSERT INTO users (id, username, password_hash) VALUES (?, ?, ?)',
      [userId, username, passwordHash]
    );

    const token = jwt.encode({ id: userId, username }, JWT_SECRET);
    res.status(201).json({ token, user: { id: userId, username } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const token = jwt.encode({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// --- PROGRAM ROUTES ---

// Get all programs for logged in user
app.get('/api/programs', authenticateToken, async (req, res) => {
  try {
    const programs = await db.all(
      'SELECT * FROM programs WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(programs);
  } catch (error) {
    console.error('Fetch programs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate and save a new program (calls n8n)
app.post('/api/programs/generate', authenticateToken, upload.single('file'), async (req, res) => {
  const formDataFields = req.body;
  const file = req.file;
  
  // Replace localhost with 127.0.0.1 to avoid Node fetch ipv6 vs IPv4 listening mismatch issues.
  let n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!n8nWebhookUrl) {
      return res.status(500).json({ error: 'N8N Webhook URL is not configured.' });
  }
  
  n8nWebhookUrl = n8nWebhookUrl.replace('localhost', '127.0.0.1');

  try {
    const form = new FormData();
    for (const key in formDataFields) {
      form.append(key, formDataFields[key]);
    }
    
    // We now have the file saved to disk (`req.file.path`)
    let uploadedFilePath = null;
    if (file) {
      const fs = require('fs');
      uploadedFilePath = file.path;
      form.append('file', fs.createReadStream(file.path), {
        filename: file.originalname,
        contentType: file.mimetype,
      });
    }

    const n8nResponse = await axios.post(n8nWebhookUrl, form, {
      headers: form.getHeaders()
    });

    const aiResult = n8nResponse.data;

    // We must map the arrays the same way the React app used to do it
    let mappedResults = { beslenme: null, antrenman: null };
    
    if (Array.isArray(aiResult)) {
      aiResult.forEach(item => {
        if (item.beslenme) mappedResults.beslenme = [item];
        if (item.antrenman) mappedResults.antrenman = [item];
      });
    } else {
      mappedResults = aiResult; // Fallback
    }

    // 2. Save result to database
    const programId = uuidv4();
    
    // We store the structured string so the frontend can parse it and render lists
    const dietPlan = mappedResults.beslenme ? JSON.stringify(mappedResults.beslenme) : "No diet plan generated.";
    const workoutPlan = mappedResults.antrenman ? JSON.stringify(mappedResults.antrenman) : "No workout plan generated.";
    
    // Extract the edited image
    let editedImageBase64 = null;
    if (aiResult.edited) {
        // n8n binary streams might come back as full objects with mime type or simple string payloads
        if (typeof aiResult.edited === 'string') {
            editedImageBase64 = aiResult.edited;
        } else if (aiResult.edited.data) {
           // Standard n8n binary object
           editedImageBase64 = `data:${aiResult.edited.mimeType || 'image/jpeg'};base64,${aiResult.edited.data}`;
        }
    }

    await db.run(
      'INSERT INTO programs (id, user_id, form_data, diet_plan, workout_plan, edited_image, raw_upload_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [programId, req.user.id, JSON.stringify(formDataFields), dietPlan, workoutPlan, editedImageBase64, uploadedFilePath]
    );

    // 3. Return result to frontend
    res.status(201).json({
      id: programId,
      diet_plan: dietPlan,
      workout_plan: workoutPlan,
      edited_image: editedImageBase64,
      created_at: new Date()
    });

  } catch (error) {
    console.error('Generate program error:', error.message || error);
    res.status(500).json({ error: 'Failed to generate program from AI' });
  }
});

// Generate ONLY the image for an existing program (calls secondary n8n webhook)
app.post('/api/programs/:id/generate-image', authenticateToken, async (req, res) => {
  const { id } = req.params;
  let n8nImageWebhookUrl = process.env.N8N_IMAGE_WEBHOOK_URL;

  if (!n8nImageWebhookUrl) {
      return res.status(500).json({ error: 'N8N Image Webhook URL is not configured.' });
  }
  
  n8nImageWebhookUrl = n8nImageWebhookUrl.replace('localhost', '127.0.0.1');

  try {
    // 1. Fetch the program's original form data and image to send to n8n
    const program = await db.get('SELECT form_data, raw_upload_path FROM programs WHERE id = ? AND user_id = ?', [id, req.user.id]);
    
    if (!program) {
        return res.status(404).json({ error: 'Program not found' });
    }

    // The user ONLY wants the image sent to the secondary n8n Webhook
    const form = new FormData();
    
    if (program.raw_upload_path) {
      const fs = require('fs');
      if (fs.existsSync(program.raw_upload_path)) {
         form.append('file', fs.createReadStream(program.raw_upload_path), {
            filename: 'image.jpg',
            contentType: 'image/jpeg'
         });
      } else {
         return res.status(400).json({ error: 'Silinmiş veya bulunamayan fotoğraf. Lütfen yeni bir resim yükleyerek program oluşturun.' });
      }
    } else {
         return res.status(400).json({ error: 'Bu program için bir fotoğraf yüklenmemiş.' });
    }
    
    const n8nResponse = await axios.post(n8nImageWebhookUrl, form, {
      headers: form.getHeaders(),
      timeout: 120000, // A safe 2-minute explicit wait for axios
      responseType: 'arraybuffer' // Crucial: don't let axios corrupt raw binary images
    });

    const contentType = n8nResponse.headers['content-type'] || '';
    let editedImageBase64 = null;

    if (contentType.includes('application/json')) {
        // It returned JSON, parse the buffer to string then to JSON
        const jsonStr = n8nResponse.data.toString('utf-8');
        const aiResult = JSON.parse(jsonStr);
        let obj = Array.isArray(aiResult) ? aiResult[0] : aiResult;

        // Try extracting from known n8n structures
        let editedField = obj.edited;
        if (editedField) {
             // Sometimes it's an array of binary files: [{fileName: '...', data: '...'}]
             if (Array.isArray(editedField)) {
                 editedField = editedField[0];
             }

             if (typeof editedField === 'string') {
                 editedImageBase64 = editedField;
             } else if (editedField && editedField.data) {
                 editedImageBase64 = `data:${editedField.mimeType || 'image/jpeg'};base64,${editedField.data}`;
             }
        } else if (obj.data) { 
             let dataField = Array.isArray(obj.data) ? obj.data[0] : obj.data;
             if (typeof dataField === 'string') {
                 editedImageBase64 = dataField;
             } else if (dataField && dataField.data) {
                 editedImageBase64 = `data:${dataField.mimeType || 'image/jpeg'};base64,${dataField.data}`;
             }
        } else {
             // Fallback: look for the first large string
             for (const key in obj) {
                 if (typeof obj[key] === 'string' && obj[key].length > 1000) {
                     editedImageBase64 = obj[key];
                     break;
                 }
             }
        }

        // Prefix if missing
        if (editedImageBase64 && !editedImageBase64.startsWith('data:')) {
             editedImageBase64 = `data:image/jpeg;base64,${editedImageBase64}`;
        }
    } else {
        // It returned a raw image / binary file (e.g. image/jpeg or application/octet-stream)
        const base64Data = Buffer.from(n8nResponse.data, 'binary').toString('base64');
        const mime = contentType.includes('image/') ? contentType : 'image/jpeg';
        editedImageBase64 = `data:${mime};base64,${base64Data}`;
    }

    if (!editedImageBase64) {
         throw new Error(`Failed to extract image. Content-Type: ${contentType}`);
    }

    // 4. Update the database with the new image
    await db.run(
      'UPDATE programs SET edited_image = ? WHERE id = ? AND user_id = ?',
      [editedImageBase64, id, req.user.id]
    );

    // 5. Return the image to the frontend
    res.status(200).json({ edited_image: editedImageBase64 });

  } catch (error) {
    console.error('Generate image error:', error.message || error);
    res.status(500).json({ error: 'Failed to generate image from AI' });
  }
});

// Delete a program
app.delete('/api/programs/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Verify the program belongs to the requesting user before deleting
    const program = await db.get('SELECT id FROM programs WHERE id = ? AND user_id = ?', [id, req.user.id]);
    
    if (!program) {
      return res.status(404).json({ error: 'Program not found or you do not have permission to delete it.' });
    }

    await db.run('DELETE FROM programs WHERE id = ?', [id]);
    res.status(200).json({ message: 'Program successfully deleted.' });
  } catch (error) {
    console.error('Delete program error:', error);
    res.status(500).json({ error: 'Internal server error while deleting program.' });
  }
});

// Start Server
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`);
  });
}).catch(err => {
    console.error('Failed to initialize database', err);
});
