import {GoogleGenAI} from '@google/genai';
// di terminal jalankan npm install dotenv
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';

// const interaction = await ai.interactions.create({
//   model: model,
//   input: 'what is the capital of indonesia?',
// });
// console.log(interaction.output_text);
const model = process.env.MODEL;
const key = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: key,
});

const app = express();
const upload = multer();

const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello Beruang!');
});

app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;

    // const response = await ai.interactions.create({
    //   model: model,
    //   input: prompts
    // });

    const response = await ai.models.generateContent({
      model: model,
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
      model: model,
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
        model: model,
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
        model: model,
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