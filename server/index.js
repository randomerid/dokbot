import {GoogleGenAI} from '@google/genai';
// di terminal jalankan npm install dotenv
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = process.env.MODEL;
const key = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: key,
});

const app = express();
const upload = multer();

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));


// app.get('/', (req, res) => {
//   res.send('Hello Beruang!');
// });

// app.post('/api/chat', async (req, res) => {
//   try {
//     const { conversation } = req.body;

//     if (!conversation || !Array.isArray(conversation)) {
//       throw new Error( 'Message must be an array' );
//     }

//     const contents = conversation.map(({ role, text }) => ({
//       role,
//       parts: [{ text }],
//     }));

//     const response = await ai.models.generateContent({
//       model: model,
//       contents,
//       config: {
//         temperature: 0.9,
//         systemInstructions: 
//         `
//           Kamu adalah sistem AI yang membantu menjawab soal kesehatan
//           Apabila diluar konteks kesehatan, jawab dengan sopan dan beri saran untuk berkonsultasi dengan profesional medis.
//           jawab hanya dengan bahasa indonesia
//         `,
//       }
//     });

//     res.status(200).json({ result: response.text });
    
//   } catch (error) {
//     console.log(error);
//     res.status(500).json( {error: error.message });
//   }
// });

app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt
    });

    res.status(200).json({ result: response.text });
    
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating text');
  }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const imageBase64 = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          text: prompt,
        },
        {
          inlineData: {
            data: imageBase64,
            mimeType: req.file.mimetype,
          },
        },
      ],
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error generating text from image');
  }
});

app.post(
  '/generate-from-document',
  upload.single('document'),
  async (req, res) => {
    try {
      const {prompt} = req.body;
      const fileBase64 = req.file.buffer.toString('base64');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            text: prompt ?? 'tolong buat ringkasan dari documen berikut.',
            type: 'text'
          },
          {
            inlineData: {
              data: fileBase64,
              mimeType: req.file.mimetype,
            },
          },
        ],
      });

      res.status(200).json({
        response: response.text,
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error generating text');
    }
  },
);


app.post(
  '/generate-from-audio',
  upload.single('audio'),
  async (req, res) => {
    try {
      const {prompt} = req.body;
      const fileBase64 = req.file.buffer.toString('base64');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            text: prompt ?? 'tolong buatkan transkripsi dari rekaman berikut.',
            type: 'text'
          },
          {
            inlineData: {
              data: fileBase64,
              mimeType: req.file.mimetype,
            },
          },
        ],
      });

      res.status(200).json({
        response: response.text,
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error generating text');
    }
  },
);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});



app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try{
        if(!Array.isArray(conversation)) throw new Error('Message must be an Array!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config:{
                temperature: 0.7,
                topP: 0.9,
                systemInstruction: `
                    Anda adalah seorang Dokbot, Dokter Chatbot yang ahli dalam Kesehatan
                    Kemampuan anda dalam membantu mengingatkan kesehatan 
                    Ahli dalam menangani penyakit dan masalah kesehatan secara umum
                    Menjawab hanya masalah Kesehatan
                    Apabila tema tidak sesuai dengan kesehatan balas jawaban dengan santun dan singakat
                    Gunakan format Markdown untuk mempercantik jawaban Anda.
                    Gunakan **bold** untuk penekanan, bullet list untuk poin-poin, dan judul jika perlu.
                    Jangan gunakan markdown yang aneh-aneh, cukup yang sederhana saja.
                `,
            },
        });
        res.status(200).json({ result : response.text});
    }catch(e){ 
        res.status(200).json({ result : e.message });
            
    }
});